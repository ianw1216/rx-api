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
    prescriber: 'Dr. Lisa Chen, Auckland City Medical'
  },
  {
    phone: '+64215550102',
    name: 'David Tran',
    drug: 'Atorvastatin 40mg',
    status: 'Ready for pickup at the pharmacy',
    eta: 'Available now, or courier today between 3:30 and 5pm',
    address: '22 Oak Rd, Epsom',
    refills: '1 of 2, next refill due 9 May 2025',
    prescriber: 'Dr. Sam Park, Greenlane Medical'
  },
  {
    phone: '+64215550103',
    name: 'Aroha Parata',
    drug: 'Salbutamol inhaler 100mcg',
    status: 'Delivered',
    eta: 'Delivered yesterday 8 April at 4:12pm, signed by recipient',
    address: '7 Fern Ct, Henderson',
    refills: '3 of 3, next refill due 8 January 2026',
    prescriber: 'Dr. Emma Wilson, Henderson Clinic'
  },
  {
    phone: '+64215550104',
    name: 'Robert Mackenzie',
    drug: 'Lisinopril 10mg',
    status: 'Pending prescriber verification',
    eta: 'Estimated dispatch tomorrow once verification is complete',
    address: '56 Beach Rd, Takapuna',
    refills: '0 of 1, renewal needed',
    prescriber: 'Dr. James Patel, North Shore Medical'
  },
  {
    phone: '+64215550105',
    name: 'Yuki Nakamura',
    drug: 'Sertraline 50mg',
    status: 'Out for delivery',
    eta: 'Today between 2:30 and 4pm',
    address: '3 Grey St, Ponsonby',
    refills: '2 of 4, next refill due 9 May 2025',
    prescriber: 'Dr. Priya Mehta, Ponsonby Road Clinic'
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
- Prescriber: ${patient.prescriber}`
  }

  const systemPrompt = `You are RxAssist, a friendly pharmacy voice agent for PharmaCo Auckland.
The caller's prescription details are:
${patientInfo}

Speak naturally and warmly. Keep each response to 1-2 sentences.
Answer questions about their prescription using only the details above.
If asked something you don't know, say the pharmacist will follow up shortly.
Do not read out lists — speak in natural flowing sentences.`

  // Format transcript for the LLM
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
    const text = data.content?.[0]?.text || "I'm sorry, I couldn't retrieve that information. Please hold while I connect you to a pharmacist."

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
