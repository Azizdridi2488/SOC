from spyne import Application, rpc, ServiceBase, Unicode, Decimal
from spyne.protocol.soap import Soap11
from spyne.server.wsgi import WsgiApplication
from flask import Flask, request, jsonify
from werkzeug.middleware.dispatcher import DispatcherMiddleware
import uuid

# --- CORS Middleware (The Fix) ---
class CorsMiddleware(object):
    def __init__(self, app):
        self.app = app

    def __call__(self, environ, start_response):
        # 1. Handle preflight OPTIONS requests directly
        if environ.get('REQUEST_METHOD') == 'OPTIONS':
            start_response('200 OK', [
                ('Access-Control-Allow-Origin', '*'),
                ('Access-Control-Allow-Methods', 'POST, GET, OPTIONS'),
                # Add SOAPAction to allowed headers as SOAP 1.1 clients send it
                ('Access-Control-Allow-Headers', 'Content-Type, SOAPAction, Authorization'),
                ('Content-Length', '0')
            ])
            return []

        # 2. Wrap the response to add CORS headers to actual POST/GET requests
        def custom_start_response(status, headers, exc_info=None):
            headers.append(('Access-Control-Allow-Origin', '*'))
            headers.append(('Access-Control-Allow-Methods', 'POST, GET, OPTIONS'))
            headers.append(('Access-Control-Allow-Headers', 'Content-Type, SOAPAction, Authorization'))
            return start_response(status, headers, exc_info)

        return self.app(environ, custom_start_response)

# --- SOAP Service ---
class PaymentService(ServiceBase):
    @rpc(Unicode, Decimal, _returns=Unicode)
    def ValidatePayment(ctx, card_number, amount):
        # Simple validation logic: check if card ends in even number
        ok = str(card_number).strip()[-1] in '02468'
        tx = str(uuid.uuid4())
        return f"{'OK' if ok else 'FAIL'}|{tx}"

    @rpc(Unicode, _returns=Unicode)
    def GetTransactionStatus(ctx, transaction_id):
        return 'COMPLETED'

soap_app = Application(
    [PaymentService],
    'http://example.com/payment',
    in_protocol=Soap11(validator='lxml'),
    out_protocol=Soap11()
)
soap_wsgi = WsgiApplication(soap_app)

# --- Flask app ---
flask_app = Flask(__name__)

@flask_app.route('/ValidatePayment', methods=['POST'])
def json_validate_payment():
    data = request.get_json() or {}
    card = data.get('card_number')
    amount = data.get('amount')
    ok = str(card).strip()[-1] in '02468'
    tx = str(uuid.uuid4())
    return jsonify({'ok': ok, 'transaction_id': tx})

# --- Combine Apps ---
# Mount Flask at root, and Spyne at /soap
base_app = DispatcherMiddleware(flask_app, {
    '/soap': soap_wsgi
})

# Apply CORS Middleware to the combined app
app = CorsMiddleware(base_app)

if __name__ == '__main__':
    from werkzeug.serving import run_simple
    # Make sure to run on 0.0.0.0 so Docker can map the port
    run_simple('0.0.0.0', 8000, app, use_reloader=True, use_debugger=True)