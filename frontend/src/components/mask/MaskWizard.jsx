import { useEffect, useMemo, useRef, useState } from 'react'
import { NICHES, OFFERS } from './maskData'
import { apiFetch } from '../../lib/api'

const CHOICES = {
  Objective: [
    'Product launch',
    'Ongoing awareness',
    'Content production',
    'Founder visibility',
    'Product education',
    'Website traffic',
  ],
  Platforms: ['LinkedIn', 'X', 'Both'],
}

export default function MaskWizard({ path }) {
  const isCreator = path === 'join'
  const isContact = path === 'contact'
  const title = isCreator
    ? 'Creator application'
    : isContact
      ? 'Campaign inquiry'
      : 'Campaign Studio'

  const steps = useMemo(
    () =>
      isCreator
        ? [
            ['Name', 'Email', 'Country'],
            [
              'LinkedIn profile?',
              'X profile?',
              'Niche',
              'Content specialisation',
              'Portfolio link',
              'Experience',
              'Audience metrics?',
            ],
            ['Campaign categories', 'Availability', 'Compensation preferences'],
          ]
        : [
            isContact
              ? ['Name', 'Company', 'Email', 'Website', 'Industry', 'Product description']
              : ['Industry', 'Product description'],
            ['Objective', 'Platforms', 'Intended audience', 'Geography'],
            [
              'Creator preferences',
              'Creator count',
              'Content preferences',
              'Budget range',
              'Launch timeline',
            ],
          ],
    [isCreator, isContact]
  )

  const [step, setStep] = useState(0)
  const [data, setData] = useState(() => {
    const initial = {}
    if (path === 'campaign-studio') {
      try {
        const [key, val] = JSON.parse(sessionStorage.getItem('ccIndex') || '[]')
        if (steps.flat().includes(key)) initial[key] = val
        sessionStorage.removeItem('ccIndex')
      } catch {
        // ignore
      }
      try {
        const prod = sessionStorage.getItem('ccProduct') || ''
        if (prod) initial['Product description'] = prod
        sessionStorage.removeItem('ccProduct')
      } catch {
        // ignore
      }
    }
    if (!isCreator) {
      try {
        initial['Creator count'] = sessionStorage.getItem('ccCount') || '12'
        sessionStorage.removeItem('ccCount')
      } catch {
        initial['Creator count'] = '12'
      }
    }
    return initial
  })
  const [status, setStatus] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const formRef = useRef(null)

  useEffect(() => {
    setStep(0)
    setStatus('')
    setSubmitted(false)
  }, [path])

  const review = step === 3

  const draft = useMemo(() => {
    if (!review) return ''
    let text =
      `${title} — Draft\n\n` +
      steps
        .flat()
        .map((k) => `${k.replace('?', '')}: ${data[k] || '—'}`)
        .join('\n')

    if (!isCreator) {
      const objIndex = CHOICES.Objective.indexOf(data.Objective)
      const offerIdx = [0, 1, 2, 3, 2, 1][objIndex >= 0 ? objIndex : 0]
      const s = OFFERS[offerIdx]
      const p = data.Platforms || 'Both'
      const industryVal = (data.Industry || '').toLowerCase()
      const niche = NICHES.find((n) => industryVal.includes(n[0].toLowerCase()))

      text +=
        `\n\nSuggested plan for ${data['Intended audience'] || 'your audience'}\n` +
        `${s[1]}\n` +
        `${niche ? niche[1] : `${data.Industry || 'Industry'} practitioners`} and ${data['Creator preferences'] || 'verified creators'}\n` +
        `${p === 'Both' ? 'LinkedIn and X' : p} — ` +
        `${p === 'Both' ? 'X demo followed by a LinkedIn case study' : p === 'X' ? 'Short demo with follow-up thread' : 'Practitioner essay with a document carousel'}\n` +
        `${s[3]}\n` +
        `Assets needed — product access, approved facts, brand guidelines, trackable link and ` +
        `${s === OFFERS[3] ? 'founder interview notes' : s === OFFERS[0] ? 'release date and embargo details' : 'sample workflows'}.\n` +
        `Planning suggestion only. Scope and budget require review.`
    }
    return text
  }, [review, title, steps, data, isCreator])

  const handleFieldChange = (fieldName, value) => {
    setData((prev) => ({ ...prev, [fieldName]: value }))
    if (fieldName === 'Platforms') {
      const hint =
        {
          X: 'Consider a short demo and a technical thread.',
          LinkedIn: 'Consider a practitioner story and a document post.',
          Both: 'Pair a launch demo on X with a LinkedIn breakdown.',
        }[value] || ''
      setStatus(hint)
    }
  }

  const handleContinue = (e) => {
    e.preventDefault()
    if (review) return

    const currentFields = steps[step]
    const missingRequired = currentFields.some(
      (k) => !k.endsWith('?') && !(data[k] || '').trim()
    )
    const missingCreatorProfile =
      isCreator &&
      step === 1 &&
      !['LinkedIn profile?', 'X profile?'].some((k) => (data[k] || '').trim())

    if (missingRequired || missingCreatorProfile) {
      setStatus(
        'Complete required fields and include at least one creator profile where requested.'
      )
      return
    }

    setStatus('')
    setStep((s) => s + 1)
    if (window.scrollY > 100) {
      formRef.current?.scrollIntoView()
    }
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(draft)
      setStatus('Copied to clipboard.')
    } catch {
      setStatus('Select the draft text to copy it manually.')
    }
  }

  const handleDownload = () => {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([draft], { type: 'text/plain' }))
    a.download = `${path}.txt`
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  }

  const handleSubmitToBackend = async () => {
    if (submitting || submitted) return
    setSubmitting(true)
    setStatus('')
    try {
      const payload = {
        type: isCreator ? 'creator' : 'brand',
        name: data.Name || (isCreator ? 'Creator Applicant' : 'Campaign Studio Lead'),
        email: data.Email || 'brief@creatorscrew.app',
        company: data.Company || data.Industry || '',
        role: isCreator ? data.Niche || 'Creator' : data.Objective || 'Brand Brief',
        interest: isCreator
          ? data['Content specialisation'] || data['Campaign categories'] || ''
          : data.Platforms || 'LinkedIn & X',
        message: draft,
      }
      const res = await apiFetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) {
        throw new Error(json.error || 'Could not submit inquiry.')
      }
      setSubmitted(true)
      setStatus('Submitted to Creators Crew. You can also copy or download your draft below.')
    } catch (err) {
      setStatus(err.message || 'Server unavailable — use Copy draft or Download .txt.')
    } finally {
      setSubmitting(false)
    }
  }

  const stepHeading = review
    ? 'Review your draft'
    : (isCreator
        ? ['About you', 'Your work', 'Partnership preferences']
        : ['Your business', 'Campaign direction', 'Scope and timing'])[step]

  return (
    <section>
      <small>Frontend beta</small>
      <h1>{title}</h1>
      <p>
        Build your brief step-by-step. Copy, download as .txt, or submit directly to our team.
      </p>

      <form ref={formRef} onSubmit={handleContinue}>
        <small>Step {step + 1} of 4</small>
        <progress max="4" value={step + 1} />
        <h3>{stepHeading}</h3>

        {review ? (
          <pre>{draft}</pre>
        ) : (
          <div className="fields">
            {steps[step].map((k) => {
              const labelText = k.replace('?', ' (optional)')
              const isOptional = k.endsWith('?')
              const val = data[k] || ''

              if (CHOICES[k]) {
                return (
                  <label key={k}>
                    {labelText}
                    <select
                      name={k}
                      required
                      value={val}
                      onChange={(e) => handleFieldChange(k, e.target.value)}
                    >
                      <option value="">Choose…</option>
                      {CHOICES[k].map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </label>
                )
              }

              const inputType =
                k === 'Creator count'
                  ? 'number'
                  : k === 'Email'
                    ? 'email'
                    : /profile|link|Website/.test(k)
                      ? 'url'
                      : 'text'

              return (
                <label key={k}>
                  {labelText}
                  <input
                    name={k}
                    type={inputType}
                    required={!isOptional}
                    maxLength={750}
                    min={k === 'Creator count' ? 1 : undefined}
                    max={k === 'Creator count' ? 60 : undefined}
                    value={val}
                    onChange={(e) => handleFieldChange(k, e.target.value)}
                  />
                </label>
              )
            })}
          </div>
        )}

        <p role="status">{status}</p>

        <div className="actions">
          {step > 0 && (
            <button
              className="line"
              type="button"
              id="back"
              onClick={() => {
                setStatus('')
                setStep((s) => s - 1)
              }}
            >
              Back
            </button>
          )}
          {review ? (
            <>
              <button
                type="button"
                className="btn"
                disabled={submitting || submitted}
                onClick={handleSubmitToBackend}
              >
                {submitted
                  ? 'Submitted ✓'
                  : submitting
                    ? 'Submitting…'
                    : 'Submit to Creators Crew →'}
              </button>
              <button type="button" className="btn" id="copyDraft" onClick={handleCopy}>
                Copy draft
              </button>
              <button type="button" className="btn" id="saveDraft" onClick={handleDownload}>
                Download .txt
              </button>
            </>
          ) : (
            <button className="btn" type="submit">
              Continue
            </button>
          )}
        </div>
      </form>
    </section>
  )
}
