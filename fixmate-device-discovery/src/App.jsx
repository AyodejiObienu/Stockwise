import { useMemo, useState } from 'react'
import { categories, devices } from './data/devices'

const iconFor = (category) => categories.find((item) => item.name === category)?.icon ?? '▣'

export default function App() {
  const [activePage, setActivePage] = useState('Discover devices')
  const [category, setCategory] = useState('')
  const [manufacturer, setManufacturer] = useState('')
  const [selectedDevice, setSelectedDevice] = useState(null)
  const [search, setSearch] = useState('')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const manufacturers = useMemo(() => {
    const matching = devices.filter((device) => !category || device.category === category)
    return [...new Set(matching.map((device) => device.manufacturer))].sort()
  }, [category])

  const visibleDevices = useMemo(() => {
    const query = search.trim().toLowerCase()
    return devices.filter((device) => {
      const matchesCategory = !category || device.category === category
      const matchesManufacturer = !manufacturer || device.manufacturer === manufacturer
      const matchesSearch = !query || `${device.manufacturer} ${device.model} ${device.category}`.toLowerCase().includes(query)
      return matchesCategory && matchesManufacturer && matchesSearch
    })
  }, [category, manufacturer, search])

  function chooseCategory(value) {
    setCategory(value)
    setManufacturer('')
    setSelectedDevice(null)
  }

  function resetDiscovery() {
    setCategory('')
    setManufacturer('')
    setSelectedDevice(null)
    setSearch('')
    setActivePage('Discover devices')
  }

  const navItems = [
    { label: 'Overview', symbol: '⌂' },
    { label: 'Discover devices', symbol: '⌕' },
    { label: 'Troubleshooting', symbol: '⚒' },
    { label: 'Diagnostics', symbol: '◉' },
    { label: 'Repair services', symbol: '✚' },
  ]

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileMenuOpen ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-mark">F</div>
          <div><strong>FixMate</strong><span>DEVICE CARE PLATFORM</span></div>
        </div>
        <div className="nav-caption">WORKSPACE</div>
        <nav aria-label="Main navigation">
          {navItems.map((item) => (
            <button
              className={`nav-link ${activePage === item.label ? 'active' : ''}`}
              key={item.label}
              onClick={() => { setActivePage(item.label); setMobileMenuOpen(false) }}
            >
              <span className="nav-symbol">{item.symbol}</span>{item.label}
              {item.label === 'Discover devices' && <span className="nav-dot" />}
            </button>
          ))}
        </nav>
        <div className="sidebar-note">
          <div className="note-icon">✦</div>
          <strong>Need a hand?</strong>
          <p>Find the right device first, then explore ways to fix it.</p>
        </div>
        <div className="sidebar-footer"><span className="status-dot" /> FixMate support platform</div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setMobileMenuOpen(!mobileMenuOpen)} aria-label="Toggle navigation">☰</button>
          <div className="breadcrumb">Workspace <span>/</span> <strong>{activePage}</strong></div>
          <div className="topbar-right"><span className="online-label"><i /> All systems ready</span><div className="avatar">U</div></div>
        </header>

        {activePage === 'Discover devices' ? (
          <section className="content">
            <div className="welcome-row">
              <div>
                <div className="eyebrow">DEVICE DISCOVERY</div>
                <h1>Find your device<span>.</span></h1>
                <p className="intro">Let's identify your device so we can help you understand and solve the problem.</p>
              </div>
              <div className="welcome-art" aria-hidden="true"><div className="art-circle">✧</div><div className="art-device">▯</div></div>
            </div>

            <div className="search-panel">
              <div className="search-icon">⌕</div>
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by device, manufacturer or model..." aria-label="Search devices" />
              {search && <button className="clear-search" onClick={() => setSearch('')}>Clear</button>}
              <kbd>SEARCH</kbd>
            </div>

            <div className="section-heading">
              <div><div className="step-label">STEP 01</div><h2>Choose a device category</h2><p>Select the type of device you need help with.</p></div>
              {category && <button className="text-button" onClick={resetDiscovery}>Reset selection ↗</button>}
            </div>
            <div className="category-grid">
              {categories.map((item) => (
                <button key={item.name} className={`category-card ${category === item.name ? 'selected' : ''}`} onClick={() => chooseCategory(item.name)}>
                  <span className="category-icon">{item.icon}</span>
                  <span className="category-name">{item.name}</span>
                  <span className="category-detail">{item.detail}</span>
                  <span className="card-arrow">↗</span>
                </button>
              ))}
            </div>

            <div className="selection-grid">
              <section className="selection-panel">
                <div className="step-label">STEP 02</div>
                <h2>Choose manufacturer</h2>
                <p>{category ? `Manufacturers available for ${category.toLowerCase()}.` : 'Choose a category first, or browse all manufacturers.'}</p>
                <div className="manufacturer-list">
                  {(category ? manufacturers : [...new Set(devices.map((device) => device.manufacturer))].sort()).map((name) => (
                    <button key={name} className={`manufacturer-chip ${manufacturer === name ? 'chosen' : ''}`} onClick={() => { setManufacturer(manufacturer === name ? '' : name); setSelectedDevice(null) }}>
                      <span className="manufacturer-initial">{name.charAt(0)}</span>{name}<span className="chip-check">{manufacturer === name ? '✓' : '+'}</span>
                    </button>
                  ))}
                </div>
              </section>
              <section className="selection-panel model-panel">
                <div className="step-label">STEP 03</div>
                <h2>Select your model</h2>
                <p>{manufacturer ? `Available ${manufacturer} devices.` : 'Select a manufacturer to narrow down the models.'}</p>
                <div className="model-list">
                  {visibleDevices.length ? visibleDevices.slice(0, 6).map((device) => (
                    <button key={device.id} className={`model-row ${selectedDevice?.id === device.id ? 'model-selected' : ''}`} onClick={() => setSelectedDevice(device)}>
                      <span className="model-icon">{iconFor(device.category)}</span>
                      <span className="model-info"><strong>{device.model}</strong><small>{device.manufacturer} · {device.category}</small></span>
                      <span className="model-arrow">›</span>
                    </button>
                  )) : <div className="empty-state">No matching devices. Try another search or selection.</div>}
                </div>
              </section>
            </div>

            {selectedDevice && (
              <section className="selected-device">
                <div className="selected-check">✓</div>
                <div className="selected-copy"><div className="step-label">DEVICE SELECTED</div><strong>{selectedDevice.manufacturer} {selectedDevice.model}</strong><span>{selectedDevice.category} · {selectedDevice.description}</span></div>
                <button className="primary-button" onClick={() => alert('Device selection is ready. The troubleshooting and diagnostics routes will be connected when those team modules are integrated.')}>Continue to support <span>→</span></button>
              </section>
            )}
            <div className="results-footer"><span>Showing {visibleDevices.length} sample device{visibleDevices.length === 1 ? '' : 's'}</span><span>Sample data · Backend connection pending</span></div>
          </section>
        ) : (
          <section className="placeholder-page">
            <div className="eyebrow">FIXMATE WORKSPACE</div><h1>{activePage}<span>.</span></h1>
            <p>This section belongs to another FixMate module and will be connected when the team integrates its features.</p>
            <button className="primary-button" onClick={() => setActivePage('Discover devices')}>Return to device discovery →</button>
          </section>
        )}
      </main>
    </div>
  )
}