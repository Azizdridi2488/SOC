// Lightweight SOAP helper for the frontend. Builds minimal XML for ValidatePayment
export async function validatePayment(cardNumber: string, amount: number, endpoint = (typeof window !== 'undefined' && process.env.NEXT_PUBLIC_API_URL) ? `${process.env.NEXT_PUBLIC_API_URL.replace(/\/+$/,'')}:8002/ValidatePayment` : 'http://localhost:8002/ValidatePayment'){
  // For the demo SOAP container we also accept JSON; try JSON first for simplicity
  try{
    const resp = await fetch(endpoint, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({card_number: cardNumber, amount})
    })
    if(resp.ok){
      return await resp.json()
    }
  }catch(e){/* fallthrough to XML attempt */}

  // Build a minimal SOAP XML envelope as fallback
  const xml = `<?xml version="1.0" encoding="utf-8"?>\n<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:pay="http://payment/">\n  <soapenv:Header/>\n  <soapenv:Body>\n    <pay:ValidatePayment>\n      <card_number>${cardNumber}</card_number>\n      <amount>${amount}</amount>\n    </pay:ValidatePayment>\n  </soapenv:Body>\n</soapenv:Envelope>`

  const resp = await fetch(endpoint, { method: 'POST', headers: {'Content-Type':'text/xml'}, body: xml })
  const text = await resp.text()
  // Very small XML parse to extract valid and transaction_id values if present
  const valid = /<valid>(true|false)<\/valid>/.exec(text)?.[1] === 'true'
  const tx = /<transaction_id>([^<]+)<\/transaction_id>/.exec(text)?.[1] || null
  return { valid, transaction_id: tx }
}

export default { validatePayment }
