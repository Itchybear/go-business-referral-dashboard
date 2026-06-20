import React, { useEffect, useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import Cookies from 'js-cookie'
import Navbar from '../components/Navbar.jsx'
import Footer from '../components/Footer.jsx'
import './DashboardPage.css'

const BASE_URL = 'https://v9fes04dwf.execute-api.eu-north-1.amazonaws.com/api/referrals'
const PAGE_SIZE = 10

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

export default function DashboardPage() {
  const navigate = useNavigate()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState('desc')
  const [page, setPage] = useState(1)
  const [copied, setCopied] = useState('')

  const fetchReferrals = useCallback(async (searchVal, sortVal) => {
    setLoading(true)
    setError('')
    try {
      const token = Cookies.get('jwt_token')
      const params = new URLSearchParams()
      if (searchVal) params.set('search', searchVal)
      if (sortVal) params.set('sort', sortVal)
      const url = `${BASE_URL}${params.toString() ? '?' + params.toString() : ''}`
      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      })
      const json = await res.json()
      if (!res.ok) {
        setError(`${json?.message || 'Failed to load data'} (${res.status})`)
        setLoading(false)
        return
      }
      // Handle both shapes: data.referrals or data flattened
      const d = json.data || json
      setData(d)
      setPage(1)
    } catch (err) {
      setError('Network error. Please try again.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchReferrals(search, sort)
  }, [])

  function handleSearch(e) {
    const val = e.target.value
    setSearch(val)
    setPage(1)
    fetchReferrals(val, sort)
  }

  function handleSort(e) {
    const val = e.target.value
    setSort(val)
    setPage(1)
    fetchReferrals(search, val)
  }

  async function handleCopy(text, key) {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(key)
      setTimeout(() => setCopied(''), 1500)
    } catch {
      setCopied('')
    }
  }

  const referrals = data?.referrals || []
  const totalPages = Math.ceil(referrals.length / PAGE_SIZE)
  const paginatedRows = referrals.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const fromEntry = referrals.length === 0 ? 0 : (page - 1) * PAGE_SIZE + 1
  const toEntry = Math.min(page * PAGE_SIZE, referrals.length)

  return (
    <div className="dashboard-layout">
      <Navbar />
      <main className="dashboard-main">
        <div className="dashboard-container">
          {/* Header */}
          <div className="dashboard-header">
            <h1>Referral Dashboard</h1>
            <p>Track your referrals, earnings, and partner activity in one place.</p>
          </div>

          {loading && (
            <div className="loading-state">
              <div className="spinner" />
              <span>Loading your dashboard…</span>
            </div>
          )}

          {error && !loading && (
            <div className="error-state" role="alert">
              <span className="error-icon">⚠</span>
              {error}
            </div>
          )}

          {!loading && !error && data && (
            <>
              {/* Overview */}
              <section
                className="dashboard-section"
                role="region"
                aria-label="Overview metrics"
              >
                <h2 className="section-title">Overview</h2>
                <div className="metrics-grid">
                  {(data.metrics || []).map(m => (
                    <div className="metric-card" key={m.id || m.label}>
                      <span className="metric-label">{m.label}</span>
                      <span className="metric-value">{m.value}</span>
                    </div>
                  ))}
                </div>
              </section>

              {/* Service Summary */}
              <section
                className="dashboard-section"
                aria-label="Service summary"
              >
                <h2 className="section-title">Service summary</h2>
                <div className="service-summary-card">
                  {data.serviceSummary && (
                    <table className="summary-table">
                      <thead>
                        <tr>
                          <th>Service</th>
                          <th>Your Referrals</th>
                          <th>Active Referrals</th>
                          <th>Total Ref. Earnings</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td>{data.serviceSummary.service}</td>
                          <td>{data.serviceSummary.yourReferrals}</td>
                          <td>{data.serviceSummary.activeReferrals}</td>
                          <td>{data.serviceSummary.totalRefEarnings}</td>
                        </tr>
                      </tbody>
                    </table>
                  )}
                </div>
              </section>

              {/* Share Referral */}
              <section
                className="dashboard-section"
                aria-label="Share referral"
              >
                <div className="share-card">
                  <h2 className="share-title">Refer friends and earn more</h2>
                  {data.referral && (
                    <div className="share-fields">
                      <div className="share-field">
                        <label className="share-label">Your Referral Link</label>
                        <div className="share-input-row">
                          <input
                            type="text"
                            readOnly
                            value={data.referral.link}
                            className="share-input"
                            aria-label="Your Referral Link"
                          />
                          <button
                            className={`copy-btn${copied === 'link' ? ' copied' : ''}`}
                            onClick={() => handleCopy(data.referral.link, 'link')}
                          >
                            {copied === 'link' ? 'Copied!' : 'Copy'}
                          </button>
                        </div>
                      </div>
                      <div className="share-field">
                        <label className="share-label">Your Referral Code</label>
                        <div className="share-input-row">
                          <input
                            type="text"
                            readOnly
                            value={data.referral.code}
                            className="share-input"
                            aria-label="Your Referral Code"
                          />
                          <button
                            className={`copy-btn${copied === 'code' ? ' copied' : ''}`}
                            onClick={() => handleCopy(data.referral.code, 'code')}
                          >
                            {copied === 'code' ? 'Copied!' : 'Copy'}
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </section>

              {/* All Referrals Table */}
              <section className="dashboard-section">
                <h2 className="section-title">All referrals</h2>
                <div className="table-controls">
                  <input
                    type="text"
                    placeholder="Name or service…"
                    value={search}
                    onChange={handleSearch}
                    className="search-input"
                    aria-label="Search referrals"
                  />
                  <label className="sort-label">
                    Sort by date
                    <select value={sort} onChange={handleSort} className="sort-select">
                      <option value="desc">Newest first</option>
                      <option value="asc">Oldest first</option>
                    </select>
                  </label>
                </div>

                <div className="table-wrapper">
                  <table className="referrals-table">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Service</th>
                        <th>Date</th>
                        <th>Profit</th>
                      </tr>
                    </thead>
                    <tbody>
                      {paginatedRows.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="empty-state">No matching entries</td>
                        </tr>
                      ) : (
                        paginatedRows.map(row => (
                          <tr
                            key={row.id}
                            className="table-row"
                            onClick={() => navigate(`/referral/${row.id}`)}
                            tabIndex={0}
                            onKeyDown={e => {
                              if (e.key === 'Enter' || e.key === ' ') navigate(`/referral/${row.id}`)
                            }}
                            aria-label={`View referral for ${row.name}`}
                          >
                            <td className="td-name">{row.name}</td>
                            <td>{row.serviceName}</td>
                            <td>{formatDate(row.date)}</td>
                            <td className="td-profit">{formatProfit(row.profit)}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                {referrals.length > 0 && (
                  <div className="pagination">
                    <span className="pagination-info">
                      Showing {fromEntry}–{toEntry} of {referrals.length} entries
                    </span>
                    <div className="pagination-controls">
                      <button
                        className="page-btn"
                        onClick={() => setPage(p => p - 1)}
                        disabled={page === 1}
                      >
                        Previous
                      </button>
                      {totalPages > 1 &&
                        Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                          <button
                            key={p}
                            className={`page-num${p === page ? ' active' : ''}`}
                            onClick={() => setPage(p)}
                          >
                            {p}
                          </button>
                        ))
                      }
                      <button
                        className="page-btn"
                        onClick={() => setPage(p => p + 1)}
                        disabled={page === totalPages || totalPages === 0}
                      >
                        Next
                      </button>
                    </div>
                  </div>
                )}
              </section>
            </>
          )}
        </div>
      </main>
      <Footer />
    </div>
  )
}
