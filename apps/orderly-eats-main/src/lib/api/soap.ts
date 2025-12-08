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

      // Spyne returns: <pay:ValidatePaymentResponse>OK|uuid</pay:ValidatePaymentResponse>
      const resultTag =
        xmlDoc.getElementsByTagName('ValidatePaymentResponse')[0] ||
        xmlDoc.getElementsByTagName('pay:ValidatePaymentResponse')[0];

      if (!resultTag || !resultTag.textContent) {
        console.error("SOAP RAW RESPONSE:", text);
        throw new Error('Invalid SOAP response format');
      }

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
