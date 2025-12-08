import { API_CONFIG } from './config';

interface ValidatePaymentParams {
  cardNumber: string;
  amount: number;
}

interface ValidatePaymentResult {
  valid: boolean;
  transactionId: string;
}

export const soapApi = {
  validatePayment: async ({ cardNumber, amount }: ValidatePaymentParams): Promise<ValidatePaymentResult> => {
    
    // We send 'pay:' prefix, but backend might return 'tns:' or others
    const xmlBody = `<?xml version="1.0" encoding="utf-8"?>
<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"
                  xmlns:pay="http://example.com/payment">
   <soapenv:Header/>
   <soapenv:Body>
      <pay:ValidatePayment>
         <pay:card_number>${cardNumber}</pay:card_number>
         <pay:amount>${amount.toFixed(2)}</pay:amount>
      </pay:ValidatePayment>
   </soapenv:Body>
</soapenv:Envelope>`;

    try {
      const response = await fetch(API_CONFIG.SOAP_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'text/xml; charset=utf-8',
          'SOAPAction': '""'
        },
        body: xmlBody,
      });

      if (!response.ok) {
        throw new Error(`SOAP request failed: ${response.statusText}`);
      }

      const text = await response.text();
      const parser = new DOMParser();
      const xmlDoc = parser.parseFromString(text, 'text/xml');

      // Check for XML parsing errors (browser specific)
      const parseError = xmlDoc.getElementsByTagName("parsererror");
      if (parseError.length > 0) {
        console.error("XML Parsing Error:", text);
        throw new Error("Failed to parse SOAP XML response");
      }

      // Robust tag finding strategy:
      // 1. Look for the specific result tag with 'tns' prefix (seen in logs)
      // 2. Look for the result tag with 'pay' prefix (sent in request)
      // 3. Look for the result tag without prefix (wildcard/local name)
      // 4. Fallback to the Response parent tag if specific result not found
      const resultTag =
        xmlDoc.getElementsByTagName('tns:ValidatePaymentResult')[0] ||
        xmlDoc.getElementsByTagName('pay:ValidatePaymentResult')[0] ||
        xmlDoc.getElementsByTagName('ValidatePaymentResult')[0] ||
        xmlDoc.getElementsByTagName('tns:ValidatePaymentResponse')[0] ||
        xmlDoc.getElementsByTagName('ValidatePaymentResponse')[0];

      if (!resultTag || !resultTag.textContent) {
        console.error("SOAP RAW RESPONSE:", text);
        
        // Check if it's a SOAP Fault
        const fault = xmlDoc.getElementsByTagName('soap11env:Fault')[0] || 
                      xmlDoc.getElementsByTagName('faultstring')[0];
        if (fault && fault.textContent) {
           throw new Error(`SOAP Fault: ${fault.textContent}`);
        }
        
        throw new Error('Invalid SOAP response format: Result tag not found');
      }

      // Parse "STATUS|UUID" string
      const [status, txId] = resultTag.textContent.split('|');

      return {
        valid: status === 'OK',
        transactionId: txId || '',
      };

    } catch (error) {
      console.error('SOAP API Error:', error);
      throw error;
    }
  },
};