
import { useCallback, useEffect, useRef, useState } from 'react'
import type { ChangeEvent, ReactNode } from 'react'
import { Link, NavLink, Route, Routes, useLocation, useParams } from 'react-router-dom'
import { ArrowDownRight, ArrowLeft, ArrowRight, ArrowUpRight, BedDouble, Check, ChevronDown, Heart, House, MapPin, Menu, Search, SlidersHorizontal, X } from 'lucide-react'
import { imageFallback, properties, type Property } from './data'
import { heroVideoSrc } from './siteConfig'

const videoPath = '/videos/forme-property-reveal.mp4'

function Header() {
  const [open, setOpen] = useState(false)
  const location = useLocation()

  useEffect(() => setOpen(false), [location.pathname])

  return (
    <header className="site-header">
      <Link to="/" className="wordmark" aria-label="FORME home">
        FORME<span>PROPERTY, CONSIDERED</span>
      </Link>

      <button
        className="mobile-menu"
        onClick={() => setOpen(!open)}
        aria-label={open ? 'Close navigation' : 'Open navigation'}
        aria-expanded={open}
      >
        {open ? <X /> : <Menu />}
      </button>

      <nav className={open ? 'main-nav is-open' : 'main-nav'}>
        <NavLink to="/properties">Properties</NavLink>
        <NavLink to="/approach">Our approach</NavLink>
        <NavLink to="/services">Services</NavLink>
        <NavLink to="/about">About</NavLink>
        <Link to="/contact" className="header-cta">
          Arrange a viewing <ArrowUpRight size={14} />
        </Link>
      </nav>
    </header>
  )
}

function ScrollVideoHero() {
  const sectionRef = useRef<HTMLElementTagNameMap['i']>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const progressFillRef = useRef<HTMLElementTagNameMap['i']>(null)
  const progressTextRef = useRef<HTMLSpanElement>(null)
  const [chapterIndex, setChapterIndex] = useState(0)
  const [ready, setReady] = useState(false)
  const [videoFailed, setVideoFailed] = useState(false)
  const pendingTimeRef = useRef<number | null>(null)
  const reducedMotionRef = useRef(false)

  const chapters = [
    {
      eyebrow: 'Architecture, experienced differently',
      title: <>See the space.<br /><em>Feel the possibility.</em></>,
      description: 'A more considered way to discover exceptional homes, where architecture and experience come together.',
      marker: '01 — A HOUSE TAKES SHAPE'
    },
    {
      eyebrow: 'Designed around natural light',
      title: <>A quieter kind<br /><em>of statement.</em></>,
      description: 'Look closer at the lines, materials and light that give every considered space its character.',
      marker: '02 — LIGHT MEETS MATERIAL'
    },
    {
      eyebrow: 'Space to live differently',
      title: <>Room to breathe.<br /><em>Space to belong.</em></>,
      description: 'From open interiors to thoughtful transitions, discover the feeling behind the floor plan.',
      marker: '03 — THE INTERIOR EXPERIENCE'
    },
    {
      eyebrow: 'A different point of view',
      title: <>See beyond<br /><em>the expected.</em></>,
      description: 'A home is more than an address. It is a setting for the moments that matter.',
      marker: '04 — A NEW PERSPECTIVE'
    },
    {
      eyebrow: 'Find your sense of place',
      title: <>Your next chapter<br /><em>starts here.</em></>,
      description: 'Explore a collection shaped by architecture, atmosphere and the possibility of what comes next.',
      marker: '05 — DISCOVER FORME'
    }
  ]

  const syncVideo = useCallback(() => {
    const section = sectionRef.current
    const video = videoRef.current
    if (!section) return

    const scrollable = Math.max(1, section.offsetHeight - window.innerHeight)
    const walked = Math.min(scrollable, Math.max(0, -section.getBoundingClientRect().top))
    const progress = Math.min(1, Math.max(0, walked / scrollable))
    const chapter = Math.min(chapters.length - 1, Math.floor(progress * chapters.length))

    setChapterIndex(current => current === chapter ? current : chapter)
    if (progressFillRef.current) {
      progressFillRef.current.style.width = `${progress * 100}%`
    }
    if (progressTextRef.current) {
      progressTextRef.current.textContent = `${String(Math.round(progress * 100)).padStart(2, '0')}%`
    }

    if (!video || !ready || !Number.isFinite(video.duration) || video.duration <= 0 || reducedMotionRef.current) return

    const target = Math.min(video.duration - 0.04, Math.max(0, progress * (video.duration - 0.08)))
    pendingTimeRef.current = target

    // Do not issue another seek while the previous one is in flight. The seeked
    // handler below always applies the newest scroll position, not stale frames.
    if (!video.seeking && Math.abs(video.currentTime - target) > 0.055) {
      try {
        video.currentTime = target
      } catch {
        // Some browsers reject a seek until the media has buffered enough data.
      }
    }
  }, [ready])

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    reducedMotionRef.current = mediaQuery.matches
    const onMotionChange = () => {
      reducedMotionRef.current = mediaQuery.matches
      syncVideo()
    }
    mediaQuery.addEventListener?.('change', onMotionChange)
    let raf = 0
    const onScroll = () => {
      if (raf) return
      raf = requestAnimationFrame(() => {
        raf = 0
        syncVideo()
      })
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    syncVideo()
    return () => {
      if (raf) cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      mediaQuery.removeEventListener?.('change', onMotionChange)
    }
  }, [syncVideo])

  const applyPendingSeek = () => {
    const video = videoRef.current
    const target = pendingTimeRef.current
    if (!video || target === null || video.seeking || reducedMotionRef.current) return
    if (Math.abs(video.currentTime - target) <= 0.055) return
    try {
      video.currentTime = target
    } catch {
      // The next scroll or seeked event will retry when the browser is ready.
    }
  }

  const scrollNext = () => {
    document.getElementById('intro')?.scrollIntoView({ behavior: 'smooth' })
  }

  const active = chapters[chapterIndex]

  return (
    <section className="scroll-hero" ref={sectionRef} aria-label="Scroll-driven architectural reveal">
      <div className="scroll-stage" style={{ backgroundImage: `url(${imageFallback})`, backgroundSize: 'cover', backgroundPosition: 'center' }}>
        <video
          ref={videoRef}
          className="hero-video"
          src={heroVideoSrc}
          muted
          playsInline
          preload="auto"
          disablePictureInPicture
          onLoadedMetadata={() => {
            setReady(true)
            syncVideo()
          }}
          onSeeked={applyPendingSeek}
          onError={() => setVideoFailed(true)}
          aria-label="Cinematic architectural property reveal"
        />

        {videoFailed && <div className="video-fallback" style={{ backgroundImage: `url(${imageFallback})` }} />}
        <div className="hero-vignette" />

        <div className="hero-topline">
          <span>FORME / PROPERTY FILM 001</span>
          <span>SCROLL TO EXPLORE <ArrowDownRight size={14} /></span>
        </div>

        <div className="hero-copy" aria-live="polite" aria-atomic="true">
          <p className="eyebrow light" key={`eyebrow-${chapterIndex}`}>{active.eyebrow}</p>
          <h1 key={`title-${chapterIndex}`}>{active.title}</h1>
          <p className="hero-sub" key={`description-${chapterIndex}`}>{active.description}</p>
          <div className="hero-actions">
            <Link className="button button-light" to="/properties">Explore properties <ArrowUpRight size={15} /></Link>
            <Link className="text-button light" to="/approach">Our approach <ArrowRight size={15} /></Link>
          </div>
        </div>

        <div className="hero-bottom">
          <span className="hero-marker" key={active.marker}>{active.marker}</span>
          <span className="progress-track"><i ref={progressFillRef} /></span>
          <span ref={progressTextRef}>00%</span>
        </div>

        <button className="scroll-cue" onClick={scrollNext} aria-label="Scroll to discover">
          <span>Discover the FORME approach</span><ChevronDown size={16} />
        </button>

        {!ready && !videoFailed && <div className="video-loading">Loading architectural film…</div>}
      </div>
    </section>
  )
}

function Reveal({
  children,
  className = ''
}: {
  children: ReactNode
  className?: string
}) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const node = ref.current

    if (!node) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          node.classList.add('in-view')
          observer.disconnect()
        }
      },
      { threshold: 0.12 }
    )

    observer.observe(node)

    return () => observer.disconnect()
  }, [])

  return (
    <div ref={ref} className={`reveal ${className}`}>
      {children}
    </div>
  )
}

function PropertyCard({
  property,
  saved,
  onSave
}: {
  property: Property
  saved: boolean
  onSave: (id: string) => void
}) {
  return (
    <article className="property-card">
      <div className="property-photo">
        <Link
          to={`/properties/${property.id}`}
          aria-label={`View ${property.name}`}
        >
          <img
            src={property.image}
            alt={`${property.name} architecture`}
            loading="lazy"
            decoding="async"
            onError={e => {
              e.currentTarget.src = imageFallback
            }}
          />
        </Link>

        <span className="photo-tag">{property.status}</span>

        <button
          className={saved ? 'save-button saved' : 'save-button'}
          onClick={() => onSave(property.id)}
          aria-label={saved ? 'Remove saved property' : 'Save property'}
          aria-pressed={saved}
        >
          <Heart size={17} fill={saved ? 'currentColor' : 'none'} />
        </button>
      </div>

      <div className="property-card-info">
        <div>
          <p className="property-location">
            <MapPin size={12} />
            {property.location}
          </p>

          <h3>
            <Link to={`/properties/${property.id}`}>
              {property.name}
            </Link>
          </h3>
        </div>

        <span className="price">{property.price}</span>
      </div>

      <div className="property-specs">
        <span><BedDouble size={14} />{property.beds} beds</span>
        <span>{property.baths} baths</span>
        <span>{property.area}</span>

        <Link
          to={`/properties/${property.id}`}
          aria-label={`Details for ${property.name}`}
        >
          <ArrowUpRight size={16} />
        </Link>
      </div>
    </article>
  )
}

function FeaturedProperties({
  saved,
  onSave
}: {
  saved: string[]
  onSave: (id: string) => void
}) {
  return (
    <section className="section properties-section" id="collection">
      <div className="container">
        <Reveal className="section-heading">
          <div>
            <p className="eyebrow">The collection / 01</p>
            <h2>
              Distinctive homes.
              <br />
              <em>Individual character.</em>
            </h2>
          </div>

          <div className="heading-aside">
            <p>
              Each property tells a different story. Explore spaces selected
              for their architecture, setting and sense of possibility.
            </p>

            <Link className="underlined-link" to="/properties">
              View all properties <ArrowUpRight size={15} />
            </Link>
          </div>
        </Reveal>

        <div className="property-grid">
          {properties.slice(0, 3).map(p => (
            <PropertyCard
              key={p.id}
              property={p}
              saved={saved.includes(p.id)}
              onSave={onSave}
            />
          ))}
        </div>
      </div>
    </section>
  )
}

function Home({
  saved,
  onSave
}: {
  saved: string[]
  onSave: (id: string) => void
}) {
  return (
    <>
      <ScrollVideoHero />

      <section className="intro-section" id="intro">
        <div className="container intro-grid">
          <Reveal>
            <p className="eyebrow">Beyond the floor plan</p>

            <h2>
              Property is more than
              <br />
              a place to <em>live.</em>
            </h2>
          </Reveal>

          <Reveal>
            <p className="intro-body">
              It is the way morning light finds a room. The quiet between
              indoors and out. The feeling that a place makes possible.
              FORME brings those details forward, helping you look beyond
              the listing and see the life within the architecture.
            </p>

            <Link className="underlined-link" to="/approach">
              Discover our point of view <ArrowUpRight size={15} />
            </Link>
          </Reveal>
        </div>
      </section>

      <FeaturedProperties saved={saved} onSave={onSave} />

      <section className="film-still-section">
        <div
          className="film-still"
          style={{
            backgroundImage: `linear-gradient(90deg,rgba(15,17,14,.6),rgba(15,17,14,.02)),url(${properties[0].image})`
          }}
        >
          <div className="film-still-copy">
            <p className="eyebrow light">Spaces that stay with you</p>

            <h2>
              Good design is
              <br />
              <em>felt, not announced.</em>
            </h2>

            <Link className="button button-light" to="/approach">
              Explore the FORME philosophy <ArrowUpRight size={15} />
            </Link>
          </div>

          <span className="image-credit">
            FORME / ARCHITECTURAL STUDY
          </span>
        </div>
      </section>

      <section className="service-preview">
        <div className="container service-preview-grid">
          <Reveal>
            <p className="eyebrow">A considered process</p>

            <h2>
              Clarity at every
              <br />
              <em>step of the journey.</em>
            </h2>

            <p className="muted">
              From first discovery to a closer look, our process is designed
              to make the important details easier to understand.
            </p>

            <Link className="underlined-link" to="/services">
              Explore our services <ArrowUpRight size={15} />
            </Link>
          </Reveal>

          <div className="service-list">
            <Reveal>
              <ServiceRow
                n="01"
                title="Property discovery"
                text="A focused search around the setting, scale and details that matter to you."
              />
            </Reveal>

            <Reveal>
              <ServiceRow
                n="02"
                title="Private viewings"
                text="Take the time to understand a property beyond the photographs."
              />
            </Reveal>

            <Reveal>
              <ServiceRow
                n="03"
                title="Property presentation"
                text="Architectural storytelling and clear information for considered decisions."
              />
            </Reveal>
          </div>
        </div>
      </section>

      <section className="closing-cta">
        <div className="container closing-cta-inner">
          <p className="eyebrow light">
            Your next chapter begins somewhere
          </p>

          <h2>
            Let's find the place
            <br />
            <em>that feels like you.</em>
          </h2>

          <Link className="button button-light" to="/contact">
            Start a conversation <ArrowUpRight size={15} />
          </Link>

          <span className="cta-orbit orbit-one" />
          <span className="cta-orbit orbit-two" />
        </div>
      </section>
    </>
  )
}

function ServiceRow({
  n,
  title,
  text
}: {
  n: string
  title: string
  text: string
}) {
  return (
    <div className="service-row">
      <span className="service-number">{n}</span>

      <div>
        <h3>{title}</h3>
        <p>{text}</p>
      </div>

      <ArrowUpRight size={16} />
    </div>
  )
}

function PageIntro({
  label,
  title,
  sub
}: {
  label: string
  title: ReactNode
  sub: string
}) {
  return (
    <section className="page-intro">
      <div className="container">
        <p className="eyebrow">{label}</p>
        <h1>{title}</h1>
        <p className="page-intro-sub">{sub}</p>
      </div>
    </section>
  )
}

function Listings({
  saved,
  onSave
}: {
  saved: string[]
  onSave: (id: string) => void
}) {
  const [query, setQuery] = useState('')
  const [type, setType] = useState('All properties')
  const [sort, setSort] = useState('Featured')

  const filtered = properties
    .filter(
      p =>
        `${p.name} ${p.location} ${p.category}`
          .toLowerCase()
          .includes(query.toLowerCase()) &&
        (type === 'All properties' || p.category === type)
    )
    .sort((a, b) =>
      sort === 'Price: low to high'
        ? (a.priceValue || Infinity) - (b.priceValue || Infinity)
        : sort === 'Price: high to low'
          ? b.priceValue - a.priceValue
          : 0
    )

  return (
    <>
      <PageIntro
        label="The collection / 02"
        title={
          <>
            Find your next
            <br />
            <em>point of view.</em>
          </>
        }
        sub="Browse homes with architectural character, distinctive settings and room for a new perspective."
      />

      <section className="listing-page">
        <div className="container">
          <div className="listing-toolbar">
            <label className="search-field">
              <Search size={17} />

              <input
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search by name or location"
              />
            </label>

            <label className="select-field">
              <SlidersHorizontal size={15} />

              <select
                value={type}
                onChange={e => setType(e.target.value)}
              >
                <option>All properties</option>

                {Array.from(new Set(properties.map(p => p.category))).map(c => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>

            <label className="select-field">
              <select
                value={sort}
                onChange={e => setSort(e.target.value)}
              >
                <option>Featured</option>
                <option>Price: low to high</option>
                <option>Price: high to low</option>
              </select>
            </label>
          </div>

          <p className="results-count">
            {filtered.length} properties in the collection
          </p>

          {filtered.length ? (
            <div className="property-grid">
              {filtered.map(p => (
                <PropertyCard
                  key={p.id}
                  property={p}
                  saved={saved.includes(p.id)}
                  onSave={onSave}
                />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <House size={26} />
              <h3>No properties found</h3>
              <p>Try another search or clear your filters.</p>

              <button
                className="button button-dark"
                onClick={() => {
                  setQuery('')
                  setType('All properties')
                }}
              >
                Clear filters
              </button>
            </div>
          )}
        </div>
      </section>
    </>
  )
}

function PropertyDetail({
  saved,
  onSave
}: {
  saved: string[]
  onSave: (id: string) => void
}) {
  const { id } = useParams()
  const p = properties.find(item => item.id === id)

  if (!p) {
    return (
      <PageIntro
        label="Not found"
        title={
          <>
            This property
            <br />
            <em>isn't here.</em>
          </>
        }
        sub="The listing may have moved or is no longer available."
      />
    )
  }

  return (
    <>
      <section
        className="detail-cover"
        style={{
          backgroundImage: `linear-gradient(0deg,rgba(15,17,14,.65),rgba(15,17,14,.02) 70%),url(${p.image})`
        }}
      >
        <div className="container detail-cover-copy">
          <Link className="back-link" to="/properties">
            <ArrowLeft size={15} /> Back to collection
          </Link>

          <p className="eyebrow light">
            {p.status} / {p.category}
          </p>

          <h1>{p.name}</h1>

          <p>
            <MapPin size={15} />
            {p.location}
          </p>
        </div>
      </section>

      <section className="detail-main">
        <div className="container detail-grid">
          <div>
            <p className="eyebrow">Property overview</p>

            <h2>
              A closer look at
              <br />
              <em>the details.</em>
            </h2>

            <p className="detail-description">{p.description}</p>

            <div className="detail-facts">
              <div>
                <span>Bedrooms</span>
                <strong>{p.beds}</strong>
              </div>

              <div>
                <span>Bathrooms</span>
                <strong>{p.baths}</strong>
              </div>

              <div>
                <span>Interior</span>
                <strong>{p.area}</strong>
              </div>

              <div>
                <span>Category</span>
                <strong>{p.category}</strong>
              </div>
            </div>

            <h3 className="detail-subhead">The architecture</h3>

            <p className="detail-description">
              Explore the way light, material and proportion shape the
              experience of a home. Arrange a viewing to confirm property
              details and availability with the relevant representative.
            </p>
          </div>

          <aside className="enquiry-card">
            <p className="eyebrow">Private enquiry</p>

            <h3>{p.price}</h3>

            <p className="muted">
              Interested in this property? Speak with our team to request
              further information or arrange a viewing.
            </p>

            <Link
              className="button button-dark full-button"
              to={`/contact?property=${p.id}`}
            >
              Enquire about this property <ArrowUpRight size={15} />
            </Link>

            <button
              className="save-detail"
              onClick={() => onSave(p.id)}
              aria-pressed={saved.includes(p.id)}
            >
              <Heart
                size={16}
                fill={saved.includes(p.id) ? 'currentColor' : 'none'}
              />

              {saved.includes(p.id)
                ? 'Saved to shortlist'
                : 'Save to shortlist'}
            </button>
          </aside>
        </div>
      </section>
    </>
  )
}

function ContentPage({
  kind
}: {
  kind: 'approach' | 'about' | 'services'
}) {
  const content = {
    approach: {
      label: 'The FORME approach',
      title: (
        <>
          A home is a feeling
          <br />
          before it is an <em>address.</em>
        </>
      ),
      sub: 'We believe the best property decisions begin with a better way of seeing.'
    },

    about: {
      label: 'About FORME',
      title: (
        <>
          A more considered
          <br />
          <em>property experience.</em>
        </>
      ),
      sub: 'An independent real-estate concept built around architecture, clarity and the human experience of space.'
    },

    services: {
      label: 'Our services',
      title: (
        <>
          A clearer way
          <br />
          <em>to move forward.</em>
        </>
      ),
      sub: 'Thoughtful guidance through discovery, presentation and the next steps towards a property.'
    }
  }[kind]

  return (
    <>
      <PageIntro {...content} />

      <section className="content-page">
        <div className="container content-two-col">
          <Reveal>
            <p className="eyebrow">Our point of view</p>

            <h2>
              {kind === 'services' ? (
                <>
                  A process built
                  <br />
                  around <em>you.</em>
                </>
              ) : (
                <>
                  Space. Light.
                  <br />
                  <em>Perspective.</em>
                </>
              )}
            </h2>
          </Reveal>

          <Reveal>
            <p className="content-lead">
              {kind === 'services'
                ? 'Property decisions are personal. Our service framework is designed to bring clarity to each stage, with attention to what matters to you.'
                : 'Architecture is not only what you see. It is what you notice over time: how a room opens to the outdoors, how materials age, and how a place supports the life that happens within it.'}
            </p>

            <p className="muted">
              FORME is a website concept. Replace sample listing data and
              service statements with verified business information before
              launch.
            </p>
          </Reveal>
        </div>

        <div className="container content-services">
          {(
            kind === 'services'
              ? [
                  ['01', 'Property discovery', 'A focused shortlist based on your priorities and practical requirements.'],
                  ['02', 'Private viewings', 'A closer look at the property, its details and its setting'],
                  ['03', 'Property presentation', 'Clear information and considered visual storytelling for property owners.'],
                  ['04', 'Buyer and seller guidance', 'A conversation about your next step with the appropriate local professional.']
                ]
              : [
                  ['01', 'Look closer', 'Move beyond the first impression to understand proportion, light and material.'],
                  ['02', 'Consider the setting', 'A property is shaped by its surroundings as much as its floor plan.'],
                  ['03', 'Make an informed decision', 'Clear, verified information should sit alongside compelling presentation.']
                ]
          ).map(row => (
            <ServiceRow
              key={row[0]}
              n={row[0]}
              title={row[1]}
              text={row[2]}
            />
          ))}
        </div>
      </section>
    </>
  )
}

function Contact() {
  const [sent, setSent] = useState(false)

  const [values, setValues] = useState({
    name: '',
    email: '',
    phone: '',
    interest: 'Buying a property',
    message: ''
  })

  const propertyId = new URLSearchParams(useLocation().search).get('property')
  const property = properties.find(p => p.id === propertyId)

  const update = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    setValues(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }))
  }

  return (
    <>
      <PageIntro
        label="Contact / Private enquiry"
        title={
          <>
            Every good move
            <br />
            starts with a <em>conversation.</em>
          </>
        }
        sub="Tell us a little about what you are looking for. We'll help you find the right next step."
      />

      <section className="contact-page">
        <div className="container contact-grid">
          <div>
            <p className="eyebrow">Start a conversation</p>

            <h2>
              What does your
              <br />
              next place <em>look like?</em>
            </h2>

            <p className="muted">
              Use the form to outline your plans, ask about a property or
              request a viewing.
            </p>

            <div className="contact-note">
              <span>01</span>
              <p>
                <strong>Thoughtful by design</strong>
                <br />
                Your enquiry starts with the details that matter to you.
              </p>
            </div>

            <div className="contact-note">
              <span>02</span>
              <p>
                <strong>Clear next steps</strong>
                <br />
                Confirm real contact details and response times before
                publishing.
              </p>
            </div>
          </div>

          <form
            className="contact-form"
            onSubmit={e => {
              e.preventDefault()
              setSent(true)
            }}
          >
            <p className="eyebrow">Your details</p>

            {property && (
              <div className="form-property">
                Enquiring about: <strong>{property.name}</strong>
              </div>
            )}

            <div className="form-row">
              <label>
                Full name *
                <input
                  name="name"
                  required
                  value={values.name}
                  onChange={update}
                  placeholder="Your name"
                />
              </label>

              <label>
                Email address *
                <input
                  name="email"
                  type="email"
                  required
                  value={values.email}
                  onChange={update}
                  placeholder="you@example.com"
                />
              </label>
            </div>

            <div className="form-row">
              <label>
                Phone (optional)
                <input
                  name="phone"
                  type="tel"
                  value={values.phone}
                  onChange={update}
                  placeholder="+1 (000) 000-0000"
                />
              </label>

              <label>
                I'm interested in
                <select
                  name="interest"
                  value={values.interest}
                  onChange={update}
                >
                  <option>Buying a property</option>
                  <option>Selling a property</option>
                  <option>Private viewing</option>
                  <option>Property presentation</option>
                  <option>General enquiry</option>
                </select>
              </label>
            </div>

            <label>
              Tell us more *
              <textarea
                name="message"
                required
                value={values.message}
                onChange={update}
                placeholder="What would you like us to know?"
              />
            </label>

            <button
              className="button button-dark full-button"
              type="submit"
            >
              Submit enquiry <ArrowUpRight size={15} />
            </button>

            <p className="form-disclaimer">
              Demo form only. Connect a secure backend or CRM before
              accepting real enquiries.
            </p>

            {sent && (
              <p className="form-success">
                <Check size={16} />
                Form validated locally. No message has been sent because
                a backend is not connected.
              </p>
            )}
          </form>
        </div>
      </section>
    </>
  )
}

function Saved({
  saved,
  onSave
}: {
  saved: string[]
  onSave: (id: string) => void
}) {
  const items = properties.filter(p => saved.includes(p.id))

  return (
    <>
      <PageIntro
        label="Your shortlist"
        title={
          <>
            A few places
            <br />
            <em>to come back to.</em>
          </>
        }
        sub="Keep the properties you want to explore a little further in one place."
      />

      <section className="listing-page">
        <div className="container">
          {items.length ? (
            <div className="property-grid">
              {items.map(p => (
                <PropertyCard
                  key={p.id}
                  property={p}
                  saved={true}
                  onSave={onSave}
                />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <Heart size={26} />
              <h3>Your shortlist is waiting</h3>
              <p>Tap the heart on a property to save it here.</p>

              <Link className="button button-dark" to="/properties">
                Browse properties
              </Link>
            </div>
          )}
        </div>
      </section>
    </>
  )
}

function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-main">
          <div>
            <Link to="/" className="footer-wordmark">
              FORME
            </Link>

            <p className="footer-manifesto">
              Architecture, experience
              <br />
              and the feeling of home.
            </p>
          </div>

          <div className="footer-column">
            <span>Explore</span>
            <Link to="/properties">Properties</Link>
            <Link to="/approach">Our approach</Link>
            <Link to="/services">Services</Link>
            <Link to="/about">About FORME</Link>
          </div>

          <div className="footer-column">
            <span>Get in touch</span>
            <Link to="/contact">Private enquiries</Link>
            <Link to="/contact">Arrange a viewing</Link>

            <a
              href="#top"
              onClick={e => {
                e.preventDefault()
                window.scrollTo({ top: 0, behavior: 'smooth' })
              }}
            >
              Back to top ↑
            </a>
          </div>

          <div className="footer-contact">
            <p className="eyebrow light">
              A new perspective starts here
            </p>

            <Link className="footer-cta" to="/contact">
              Start a conversation <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} FORME. All rights reserved.</span>
          <span>
            Property details and sample prices are illustrative until
            verified.
          </span>
          <span>Privacy · Terms</span>
        </div>
      </div>
    </footer>
  )
}

export default function App() {
  const [saved, setSaved] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('forme-shortlist') || '[]')
    } catch {
      return []
    }
  })

  const onSave = (id: string) => {
    setSaved(old => {
      const next = old.includes(id)
        ? old.filter(x => x !== id)
        : [...old, id]

      localStorage.setItem('forme-shortlist', JSON.stringify(next))

      return next
    })
  }

  const location = useLocation()

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [location.pathname])

  return (
    <div id="top" className="app-shell">
      <Header />

      <Routes>
        <Route
          path="/"
          element={<Home saved={saved} onSave={onSave} />}
        />

        <Route
          path="/properties"
          element={<Listings saved={saved} onSave={onSave} />}
        />

        <Route
          path="/properties/:id"
          element={<PropertyDetail saved={saved} onSave={onSave} />}
        />

        <Route
          path="/approach"
          element={<ContentPage kind="approach" />}
        />

        <Route
          path="/services"
          element={<ContentPage kind="services" />}
        />

        <Route
          path="/about"
          element={<ContentPage kind="about" />}
        />

        <Route
          path="/contact"
          element={<Contact />}
        />

        <Route
          path="/saved"
          element={<Saved saved={saved} onSave={onSave} />}
        />

        <Route
          path="*"
          element={
            <PageIntro
              label="Not found"
              title={
                <>
                  This page
                  <br />
                  <em>isn't here.</em>
                </>
              }
              sub="The page you requested could not be found."
            />
          }
        />
      </Routes>

      <Footer />
    </div>
  )
}
