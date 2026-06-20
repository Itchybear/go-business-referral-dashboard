import React, { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import Cookies from 'js-cookie'
import Navbar from '../components/Navbar.jsx'
import Footer from '../components/Footer.jsx'
import './ReferralDetailPage.css'

const BASE_URL = 'https://v9fes04dwf.execute-api.eu-north-1.amazonaws.com/api/referrals'

function formatDate(isoDate) {
  if (!isoDate) return ''
  return isoDate.replace(/-/g, '/')
}

function formatProfit(amount) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount)
}

export default function ReferralDetailPage() {
  const { id } = useParams()
  const [referral, setReferral] = useState(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    async function fetchDetail() {
      setLoading(true)
      setNotFound(false)
      try {
        const token = Cookies.get('jwt_token')
        const res = await fetch(`${BASE_URL}?id=${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        const json = await res.json()

        if (!res.ok) {
          setNotFound(true)
          setLoading(false)
          return
        }

        const d = json.data || json

        // Could be a single object with id field (detail response)
        if (d && !Array.isArray(d) && d.id !== undefined) {
          if (String(d.id) === String(id)) {
            setReferral(d)
          } else {
            setNotFound(true)
          }
        } else {
          // Could be wrapped in referrals array
          const list = d?.referrals || (Array.isArray(d) ? d : [])
          const found = list.find(r => String(r.id) === String(id))
          if (found) {
            setReferral(found)
          } else {
            setNotFound(true)
          }
        }
      } catch {
        setNotFound(true)
      } finally {
        setLoading(false)
      }
    }
    fetchDetail()
  }, [id])

  return (
    <div className="detail-layout">
      <Navbar />
      <main className="detail-main">
        <div className="detail-container">
          <Link to="/" className="back-link">← Back to dashboard</Link>

          {loading && (
            <div className="loading-state">
              <div className="spinner" />
              <span>Loading referral details…</span>
            </div>
          )}

          {!loading && notFound && (
            <div className="not-found-detail">
              <h1>Referral not found</h1>
              <p>The referral you're looking for doesn't exist or has been removed.</p>
              <Link to="/" className="back-link-btn">← Back to dashboard</Link>
            </div>
          )}

          {!loading && referral && (
            <div className="detail-card">
              <h1 className="detail-heading">Referral Details</h1>
              <h2 className="detail-name">{referral.name}</h2>

              <dl className="detail-list">
                <div className="detail-row">
                  <dt>Referral ID</dt>
                  <dd>#{referral.id}</dd>
                </div>
                <div className="detail-row">
                  <dt>Service Name</dt>
                  <dd>{referral.serviceName}</dd>
                </div>
                <div className="detail-row">
                  <dt>Date</dt>
                  <dd>{formatDate(referral.date)}</dd>
                </div>
                <div className="detail-row">
                  <dt>Profit</dt>
                  <dd className="detail-profit">{formatProfit(referral.profit)}</dd>
                </div>
              </dl>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  )
}
