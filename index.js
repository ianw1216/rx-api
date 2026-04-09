const express = require('express')
const app = express()
app.use(express.json())

const patients = [
  {
    phone: '+64215550101',
    name: 'Margaret Sullivan',
    drug: 'Metformin 500mg',
    status: 'Out for delivery',
    eta: 'Today between 2:30 and 4pm',
    address: '14 Acacia Ave, Remuera',
    refills: '2 of 3, next refill due 8 July 2025',
    prescriber: 'Dr. Lisa Chen, Auckland City Medical',
    instructions: 'Take one tablet twice daily with meals',
    copay: 'Southern Cross, $5.00 co-pay'
  },
  {
    phone: '+64215550102',
    name: 'David Tran',
    drug: 'Atorvastatin 40mg',
    status: 'Ready for pickup at the pharmacy',
    eta: 'Available now, or courier today between 3:30 and 5pm',
    address: '22 Oak Rd, Epsom',
    refills: '1 of 2, next refill due 9 May 2025',
    prescriber: 'Dr. Sam Park, Greenlane Medical',
    instructions: 'Take one tablet at night with or without food',
    copay: 'NIB, $3.00 co-pay'
  },
  {
    phone: '+64215550103',
    name: 'Aroha Parata',
    drug: 'Salbutamol inhaler 100mcg',
    status: 'Delivered',
    eta: 'Delivered 8 April at 4:12pm, signed by recipient',
    address: '7 Fern Ct, Henderson',
    refills: '3 of 3, next refill due 8 January 2026',
    prescriber: 'Dr. Emma Wilson, Henderson Clinic',
    instructions: 'Use 1 to 2 puffs as needed for breathlessness, maximum 8 puffs per day',
    copay: 'AIA, no co-pay'
  },
  {
    phone: '+64215550104',
    name: 'Robert Mackenzie',
    drug: 'Lisinopril 10mg',
    status: 'Pending prescriber verification',
    eta: 'Estimated dispatch tomorrow once verification is complete',
    address: '56 Beach Rd, Takapuna',
    refills: '0 of 1, renewal needed — please contact your doctor',
    prescriber: 'Dr. James Patel, North Shore Medical',
    instructions: 'Take one tablet once daily in the morning',
    copay: 'Southern Cross, $7.50 co-pay'
  },
  {
    phone: '+64215550105',
    name: 'Yuki Nakamura',
    drug: 'Sertraline 50mg',
    status: 'Out for delivery',
    eta: 'Today between 2:30 and 4pm',
    address: '3 Grey St, Ponsonby',
    refills: '2 of 4, next refill due 9 May 2025',
    prescriber: 'Dr. Priya Mehta, Ponsonby Road Clinic',
    instructions: 'Take one tablet once daily in the morning with food',
    copay: 'Uninsured, $15.00 full price'
  },
  {
    phone: '+64215550106',
    name: 'Thomas Brennan',
    drug: 'Amoxicillin 500mg',
    status: 'Out for delivery',
    eta: 'Today between 1:00 and 2:30pm',
    address: '9 Rata St, Mount Eden',
    refills: '0 of 0, one-time course — no refills available',
    prescriber: 'Dr. Rachel Moore, Eden Medical Centre',
    instructions: 'Take one capsule three times daily for 7 days, finish the full course',
    copay: 'Southern Cross, $5.00 co-pay'
  },
  {
    phone: '+64215550107',
    name: 'Fatima Al-Hassan',
    drug: 'Levothyroxine 50mcg',
    status: 'Ready for pickup at the pharmacy',
    eta: 'Available now at PharmaCo Newmarket',
    address: '31 Clifton Rd, Herne Bay',
    refills: '5 of 6, next refill due 9 October 2025',
    prescriber: 'Dr. Oliver Grant, Auckland Endocrinology',
    instructions: 'Take one tablet every morning on an empty stomach, 30 minutes before food',
    copay: 'NIB, $3.00 co-pay'
  },
  {
    phone: '+64215550108',
    name: 'Samuel Okafor',
    drug: 'Amlodipine 5mg',
    status: 'Delivered',
    eta: 'Delivered 7 April at 2:45pm, signed by recipient',
    address: '18 Kohimarama Rd, Kohimarama',
    refills: '4 of 6, next refill due 7 July 2025',
    prescriber: 'Dr. Susan Lim, Kohimarama Family Practice',
    instructions: 'Take one tablet once daily at the same time each day',
    copay: 'AIA, no co-pay'
  },
  {
    phone: '+64215550109',
    name: 'Grace Tuilagi',
    drug: 'Omeprazole 20mg',
    status: 'Pending prescriber verification',
    eta: 'Estimated dispatch within 24 hours',
    address: '44 Captain Springs Rd, Otahuhu',
    refills: '1 of 2, next refill due 9 June 2025',
    prescriber: 'Dr. Henry Faleolo, Otahuhu Medical',
    instructions: 'Take one capsule once daily before breakfast',
    copay: 'Uninsured, $10.00 full price'
  },
  {
    phone: '+64215550110',
    name: 'Liam Fitzgerald',
    drug: 'Ventolin inhaler 100mcg',
    status: 'Out for delivery',
    eta: 'Today between 3:00 and 4:30pm',
    address: '2 Jervois Rd, Herne Bay',
    refills: '2 of 3, next refill due 9 August 2025',
    prescriber: 'Dr. Natalie Brooks, City Respiratory Clinic',
    instructions: 'Use 1 to 2 puffs as needed, shake well before use',
    copay: 'Southern Cross, $5.00 co-pay'
  }
]

// Look up patient by phone number
app.get('/prescription/:phone', (req, res) => {
  const patient = patients.find(p => p.phone === req.params.phone)
  if (!patient) return res.status(404).json({ error: 'Patient not found' })
  res.json(patient)
})

// Retell.ai Custom LLM webhook
app.post('/retell-llm', async (req, res) => {
  const { call, transcript, response_id } = req.body
  const callerPhone = call?.from_number

  let patientInfo = 'No prescription record found for this caller.'
  const patient = patients.find(p => p.phone === callerPhone)
  if (patient) {
    patientInfo = `
- Patient name: ${patient.name}
- Medication: ${patient.drug}
- Current status: ${patient.status}
- Estimated delivery: ${patient.eta}
- Delivery address: ${patient.address}
- Refills remaining: ${patient.refills}
- Dosage instructions: ${patient.instructions}
- Insurance and co-pay: ${patient.copay}
- Prescriber: ${patient.prescriber}`
  }

  const systemPrompt = `You are RxAssist, a friendly pharmacy voice agent for PharmaCo Auckland.
The caller's prescription details are:
${patientInfo}

Speak naturally and warmly. Keep each response to 1-2 sentences.
Answer questions about their prescription using only the details above.
If asked something you don't know, say the pharmacist will follow up shortly.
Do not read out lists — speak in natural flowing sentences.`

  const messages = (transcript || []).map(t => ({
    role: t.role === 'agent' ? 'assistant' : 'user',
    content: t.content
  }))

  if (messages.length === 0) {
    messages.push({ role: 'user', content: 'Hello' })
  }

  try {
    const llmRes = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json'
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 200,
        system: systemPrompt,
        messages
      })
    })

    const data = await llmRes.json()
    const text = data.content?.[0]?.text || "I'm sorry, I couldn't retrieve that information right now. Please hold while I connect you to a pharmacist."

    res.json({ response_id, content: text, content_complete: true, end_call: false })
  } catch (err) {
    console.error(err)
    res.json({ response_id, content: "I'm having trouble retrieving your details right now. Please call back shortly.", content_complete: true, end_call: true })
  }
})

// Health check
app.get('/health', (req, res) => res.json({ ok: true, patients: patients.length }))

app.listen(process.env.PORT || 3000, () => {
  console.log('RxAssist API running on port', process.env.PORT || 3000)
})
