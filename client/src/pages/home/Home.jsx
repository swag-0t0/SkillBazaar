import React, { useState, useEffect } from "react";
import "./Home.scss";
import Featured from "../../components/featured/Featured.jsx";
import PoweredBy from "../../components/poweredBy/PoweredBy.jsx";
import CatagoryCard from "../../components/CatagoryCard/CatagoryCard.jsx";
import TopSellers from "../../components/topsellers/TopSellers.jsx";
import GigCard from "../../components/gigCard/GigCard.jsx";
import LoadingSpinner from "../../components/loadingspinner/LoadingSpinner.jsx";
import newRequst from "../utils/newRequst.js";
import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router-dom";
import SearchIcon from "@mui/icons-material/Search";
import ForumOutlinedIcon from "@mui/icons-material/ForumOutlined";
import VerifiedOutlinedIcon from "@mui/icons-material/VerifiedOutlined";
import StorefrontOutlinedIcon from "@mui/icons-material/StorefrontOutlined";
import RocketLaunchOutlinedIcon from "@mui/icons-material/RocketLaunchOutlined";
import TrendingUpOutlinedIcon from "@mui/icons-material/TrendingUpOutlined";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import AutoAwesomeOutlinedIcon from "@mui/icons-material/AutoAwesomeOutlined";
import MenuBookOutlinedIcon from "@mui/icons-material/MenuBookOutlined";
import FormatQuoteIcon from "@mui/icons-material/FormatQuote";

const Home = () => {
  const [isMobile, setIsMobile] = useState(false);
  const [gigSort, setGigSort] = useState("best_selling");
  const [howTab, setHowTab] = useState("clients");
  const [openFaq, setOpenFaq] = useState(0);
  const [expandedGuide, setExpandedGuide] = useState(null);

  const navigate = useNavigate();
  const currentUser = JSON.parse(localStorage.getItem("currentUser"));

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 480);
    };
    window.addEventListener("resize", handleResize);
    handleResize();
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const {
    data: trendingGigs,
    isLoading: gigsLoading,
    error: gigsError,
  } = useQuery({
    queryKey: ["homeGigs", gigSort],
    queryFn: () =>
      newRequst.get(`/gigs?sort=${gigSort}`).then((res) => res.data),
    refetchOnWindowFocus: false,
  });

  const { data: categories } = useQuery({
    queryKey: ["categories"],
    queryFn: () => newRequst.get("/categories").then((res) => res.data),
    refetchOnWindowFocus: false,
  });

  const featuredGigs = Array.isArray(trendingGigs)
    ? trendingGigs.slice(0, 8)
    : [];

  const quickIdeas = [
    { label: "Logo & Branding", query: "Logo", icon: "fa-pen-nib" },
    { label: "AI Artwork", query: "Ai", icon: "fa-wand-magic-sparkles" },
    { label: "Web & App Dev", query: "Web", icon: "fa-code" },
    { label: "Animation & Reels", query: "Animation", icon: "fa-film" },
    { label: "Voiceover & Music", query: "Music", icon: "fa-headphones" },
    { label: "Illustration", query: "Illustration", icon: "fa-palette" },
    { label: "SEO & Marketing", query: "Marketing", icon: "fa-bullhorn" },
    { label: "UI/UX Design", query: "Design", icon: "fa-layer-group" },
  ];

  const clientSteps = [
    {
      num: "01",
      icon: <SearchIcon />,
      title: "Discover & Compare",
      desc: "Filter gigs by category, budget in ৳, delivery days, and verified client ratings to find the ideal specialist.",
    },
    {
      num: "02",
      icon: <ForumOutlinedIcon />,
      title: "Chat in Real Time",
      desc: "Discuss deliverables and share reference images directly inside SkillBazaar's full-page Messenger.",
    },
    {
      num: "03",
      icon: <VerifiedOutlinedIcon />,
      title: "Pay Safely & Download Receipt",
      desc: "Complete checkout via bKash, Nagad, or cards with SSLCommerz and download an instant PDF paycheque.",
    },
  ];

  const sellerSteps = [
    {
      num: "01",
      icon: <StorefrontOutlinedIcon />,
      title: "Build Your Seller Profile",
      desc: "Showcase your bio, social links, rating breakdown, and seller blog posts to build client trust.",
    },
    {
      num: "02",
      icon: <RocketLaunchOutlinedIcon />,
      title: "Publish Detailed Gigs",
      desc: "Add cover galleries, audio previews, clear revision counts, delivery times, and included features.",
    },
    {
      num: "03",
      icon: <TrendingUpOutlinedIcon />,
      title: "Deliver & Rise in Rankings",
      desc: "Manage orders smoothly, respond to client reviews, and earn your spot in Top Rated Sellers.",
    },
  ];

  const communityStories = [
    {
      quote:
        "Found a designer in Dhaka for our brand launch in under an hour. Paying with bKash and getting an instant PDF receipt made accounting super easy.",
      name: "Tanvir Hasan",
      role: "E-commerce Founder · Dhaka",
      tag: "Brand Identity",
      initials: "TH",
    },
    {
      quote:
        "Being able to preview audio samples directly on the gig page and clarify script tweaks in real-time chat saved us days of back-and-forth.",
      name: "Nusrat Jahan",
      role: "Content Creator · Chattogram",
      tag: "Audio & Voiceover",
      initials: "NJ",
    },
    {
      quote:
        "As a freelance developer, publishing clear packages with revision limits and sharing updates on my seller blog helped clients trust my work right away.",
      name: "Mahmudul Karim",
      role: "Full-Stack Seller · Sylhet",
      tag: "Web Development",
      initials: "MK",
    },
  ];

  const quickGuides = [
    {
      id: "brief",
      badge: "For Clients",
      title: "How to write a quick brief sellers actually love",
      summary:
        "Clear expectations lead to faster delivery and fewer revisions—even a 4-line note makes a huge difference.",
      tips: [
        "Share your goal, target audience, and preferred style or examples in chat.",
        "Mention your ideal deadline and file formats (PNG, Figma, MP3, PDF, etc.) upfront.",
        "Use the Messenger image upload button to drop quick moodboards or sketches.",
      ],
    },
    {
      id: "compare",
      badge: "Smart Hiring",
      title: "What to check before hitting Continue on a gig",
      summary:
        "Every SkillBazaar gig lays out delivery time, revisions, and past buyer feedback in one place.",
      tips: [
        "Check the sticky package card for exact delivery days and included revision count.",
        "Read client reviews and seller replies to see how they communicate.",
        "Save multiple options using the heart icon so you can compare them in Favourites.",
      ],
    },
    {
      id: "seller",
      badge: "Seller Playbook",
      title: "Standing out and landing your first orders",
      summary:
        "Small polish touches on your gig page and profile can dramatically boost buyer confidence.",
      tips: [
        "Upload crisp cover art and multiple gallery samples showing real work.",
        "Include an audio preview if you offer voiceover, music, or production gigs.",
        "Keep your Profile bio, social links, and Seller Blog updated with recent projects.",
      ],
    },
  ];

  const faqs = [
    {
      q: "How do payments work on SkillBazaar?",
      a: "Checkout runs through SSLCommerz in Bangladeshi Taka (৳ BDT), supporting bKash, Nagad, and cards. Once payment succeeds, your order appears in Orders with an instant downloadable PDF paycheque.",
    },
    {
      q: "Can I talk to a freelancer before placing an order?",
      a: "Yes! Click 'Contact Me' on any gig or 'Message Me' on a seller's profile to start a real-time conversation in the full-page Messenger, where you can also attach reference images.",
    },
    {
      q: "How do I know what's included in a gig?",
      a: "Every gig page displays a clear package card on the right with the price, delivery time in days, revision count, and a checklist of included features.",
    },
    {
      q: "How can I save gigs to review later?",
      a: "Click the heart button on any gig card while signed in to bookmark it. Your saved services live under the Favourites page from the top navigation bar.",
    },
    {
      q: "How do I start offering my own services?",
      a: "When registering a new account, toggle 'Activate seller account' (or open 'Become a Seller' from the menu). Once signed in as a seller, you can publish gigs from 'Add New Gig'.",
    },
  ];

  const activeSteps = howTab === "clients" ? clientSteps : sellerSteps;

  return (
    <div className="home" data-mobile={isMobile}>
      <Featured />
      <PoweredBy />

      {/* Casual Quick Project Inspiration Strip */}
      <section className="quick-ideas-section">
        <div className="section-inner">
          <div className="ideas-bar">
            <div className="ideas-label">
              <AutoAwesomeOutlinedIcon fontSize="small" />
              <span>What are people hiring for today?</span>
            </div>
            <div className="ideas-chips">
              {quickIdeas.map((idea) => (
                <button
                  type="button"
                  key={idea.label}
                  className="idea-chip"
                  onClick={() =>
                    navigate(`/gigs?search=${encodeURIComponent(idea.query)}`)
                  }
                >
                  <i className={`fas ${idea.icon}`} />
                  <span>{idea.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Category Discovery */}
      <section className="category-section">
        <div className="section-inner">
          <div className="section-header">
            <div>
              <span className="section-eyebrow">Browse Services</span>
              <h2>Explore popular categories</h2>
              <p className="section-sub">
                Pick a category to browse ready-to-book digital services from local specialists
              </p>
            </div>
            <Link to="/gigs" className="see-all-btn">
              See All Gigs <i className="fas fa-arrow-right" />
            </Link>
          </div>

          <div className="cards-container">
            <CatagoryCard />
          </div>
        </div>
      </section>

      {/* Live Trending Gigs Grid */}
      <section className="trending-gigs-section">
        <div className="section-inner">
          <div className="section-header">
            <div>
              <span className="section-eyebrow">Marketplace Showcase</span>
              <h2>Services in demand right now</h2>
              <p className="section-sub">
                Browse active gigs sorted by sales, ratings, or newest arrivals
              </p>
            </div>

            <div className="sort-tabs" role="tablist" aria-label="Sort gigs">
              <button
                type="button"
                className={gigSort === "best_selling" ? "active" : ""}
                onClick={() => setGigSort("best_selling")}
              >
                Best Selling
              </button>
              <button
                type="button"
                className={gigSort === "popular" ? "active" : ""}
                onClick={() => setGigSort("popular")}
              >
                Top Rated
              </button>
              <button
                type="button"
                className={gigSort === "newest" ? "active" : ""}
                onClick={() => setGigSort("newest")}
              >
                Newest
              </button>
            </div>
          </div>

          {gigsLoading ? (
            <LoadingSpinner />
          ) : gigsError ? (
            <div className="gigs-state-box error">
              Could not load services right now.
            </div>
          ) : featuredGigs.length === 0 ? (
            <div className="gigs-state-box">
              No gigs published yet.{" "}
              <Link
                to={currentUser?.isSeller ? "/add" : "/register?seller=true"}
              >
                Be the first to create one!
              </Link>
            </div>
          ) : (
            <>
              <div className="trending-gigs-grid">
                {featuredGigs.map((gig) => (
                  <GigCard key={gig._id} item={gig} />
                ))}
              </div>
              <div className="section-footer-cta">
                <Link to={`/gigs?sort=${gigSort}`} className="outline-pill-btn">
                  Browse Full Marketplace <i className="fas fa-arrow-right" />
                </Link>
              </div>
            </>
          )}
        </div>
      </section>

      {/* Casual Marketplace Snapshot Strip */}
      <section className="snapshot-section">
        <div className="section-inner">
          <div className="snapshot-card">
            <div className="snapshot-intro">
              <span className="section-eyebrow">SkillBazaar at a glance</span>
              <h3>Built for quick gigs and real collaboration</h3>
              <p>
                Whether you&apos;re launching a side hustle, refreshing a brand,
                or shipping a web project—everything stays simple and local.
              </p>
            </div>

            <div className="snapshot-stats">
              <div className="stat-tile">
                <strong>
                  {Array.isArray(categories) ? categories.length : "—"}
                </strong>
                <span>Active Categories</span>
              </div>
              <div className="stat-tile">
                <strong>
                  {Array.isArray(trendingGigs) ? trendingGigs.length : "—"}
                </strong>
                <span>Live Services Listed</span>
              </div>
              <div className="stat-tile">
                <strong>BDT &#x09F3;</strong>
                <span>Transparent Local Pricing</span>
              </div>
              <div className="stat-tile">
                <strong>Live</strong>
                <span>Socket.io Messenger &amp; Receipts</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="how-it-works">
        <div className="section-inner">
          <div className="how-header">
            <div>
              <span className="section-eyebrow">Simple Workflow</span>
              <h2>How SkillBazaar works</h2>
              <p className="section-sub">
                Built to make hiring and freelancing effortless from first chat to final receipt
              </p>
            </div>

            <div className="role-switch">
              <button
                type="button"
                className={howTab === "clients" ? "active" : ""}
                onClick={() => setHowTab("clients")}
              >
                For Clients
              </button>
              <button
                type="button"
                className={howTab === "freelancers" ? "active" : ""}
                onClick={() => setHowTab("freelancers")}
              >
                For Freelancers
              </button>
            </div>
          </div>

          <div className="steps-grid">
            {activeSteps.map((step) => (
              <div className="step-card" key={step.num}>
                <div className="step-top">
                  <div className="step-icon">{step.icon}</div>
                  <span className="step-num">{step.num}</span>
                </div>
                <h3>{step.title}</h3>
                <p>{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Dark Slate Value Proposition Showcase */}
      <section className="features">
        <div className="container">
          <div className="item features-copy">
            <span className="section-eyebrow">Why SkillBazaar</span>
            <h2>A whole world of freelance talent at your fingertips</h2>
            <p className="features-lead">
              Everything tailored for local businesses and freelancers across
              Bangladesh—transparent pricing, trusted payments, and instant
              collaboration.
            </p>

            <div className="feature-list">
              <div className="feature-row">
                <div className="feature-icon">
                  <i className="fa fa-check" aria-hidden="true" />
                </div>
                <div>
                  <div className="title">Best for every budget</div>
                  <p>
                    Project-based pricing in ৳ BDT with clear delivery times and
                    revision counts upfront.
                  </p>
                </div>
              </div>

              <div className="feature-row">
                <div className="feature-icon">
                  <i className="fa fa-check" aria-hidden="true" />
                </div>
                <div>
                  <div className="title">Local Bangladeshi talent</div>
                  <p>
                    Work with specialists who understand local languages, design
                    needs, and business culture.
                  </p>
                </div>
              </div>

              <div className="feature-row">
                <div className="feature-icon">
                  <i className="fa fa-check" aria-hidden="true" />
                </div>
                <div>
                  <div className="title">Verified reviews &amp; ratings</div>
                  <p>
                    Read detailed seller reviews, inspect portfolios, and follow
                    seller blogs before ordering.
                  </p>
                </div>
              </div>

              <div className="feature-row">
                <div className="feature-icon">
                  <i className="fa fa-check" aria-hidden="true" />
                </div>
                <div>
                  <div className="title">Secure checkout &amp; receipts</div>
                  <p>
                    Pay seamlessly via bKash, Nagad, or cards through SSLCommerz
                    with downloadable PDF receipts.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="item features-media">
            <div className="video-frame">
              <video
                src="/img/video.mp4"
                autoPlay
                muted
                loop
                playsInline
                className="full-width-video"
              />
              <div className="video-badge">
                <span className="pulse-dot" />
                <span>Built for Bangladesh&apos;s Digital Economy</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Top Rated Sellers */}
      <section className="top-sellers-section">
        <TopSellers />
      </section>

      {/* Community Voices / Casual Stories */}
      <section className="community-section">
        <div className="section-inner">
          <div className="section-header centered">
            <div>
              <span className="section-eyebrow">Community Stories</span>
              <h2>Loved by creators &amp; local teams</h2>
              <p className="section-sub">
                How everyday buyers and independent freelancers get things done on SkillBazaar
              </p>
            </div>
          </div>

          <div className="stories-grid">
            {communityStories.map((story) => (
              <div className="story-card" key={story.name}>
                <div className="story-top">
                  <span className="story-tag">{story.tag}</span>
                  <FormatQuoteIcon className="quote-icon" />
                </div>
                <p className="story-quote">&ldquo;{story.quote}&rdquo;</p>
                <div className="story-author">
                  <div className="author-avatar">{story.initials}</div>
                  <div>
                    <strong>{story.name}</strong>
                    <span>{story.role}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Casual Tips & Quick Guides */}
      <section className="guides-section">
        <div className="section-inner">
          <div className="section-header">
            <div>
              <span className="section-eyebrow">Helpful Tips</span>
              <h2>Quick guides to get started</h2>
              <p className="section-sub">
                Casual, practical pointers whether you&apos;re booking your first service or setting up shop
              </p>
            </div>
          </div>

          <div className="guides-grid">
            {quickGuides.map((guide) => {
              const isOpen = expandedGuide === guide.id;
              return (
                <div
                  className={`guide-card ${isOpen ? "open" : ""}`}
                  key={guide.id}
                >
                  <div className="guide-head">
                    <span className="guide-badge">{guide.badge}</span>
                    <MenuBookOutlinedIcon className="guide-icon" fontSize="small" />
                  </div>
                  <h3>{guide.title}</h3>
                  <p className="guide-summary">{guide.summary}</p>

                  {isOpen && (
                    <ul className="guide-tips">
                      {guide.tips.map((tip, i) => (
                        <li key={i}>{tip}</li>
                      ))}
                    </ul>
                  )}

                  <button
                    type="button"
                    className="guide-toggle"
                    onClick={() =>
                      setExpandedGuide(isOpen ? null : guide.id)
                    }
                  >
                    <span>{isOpen ? "Hide tips" : "Read quick tips"}</span>
                    <ExpandMoreIcon
                      className={`chevron ${isOpen ? "rotated" : ""}`}
                      fontSize="small"
                    />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Casual FAQ Accordion */}
      <section className="faq-section">
        <div className="section-inner">
          <div className="faq-layout">
            <div className="faq-intro">
              <span className="section-eyebrow">Quick Answers</span>
              <h2>Frequently asked questions</h2>
              <p>
                Curious how orders, chats, or seller accounts work? Here are the
                essentials in plain English.
              </p>
              <Link to="/gigs" className="faq-browse-link">
                Start browsing services <i className="fas fa-arrow-right" />
              </Link>
            </div>

            <div className="faq-list">
              {faqs.map((item, idx) => {
                const active = openFaq === idx;
                return (
                  <div
                    className={`faq-item ${active ? "open" : ""}`}
                    key={item.q}
                  >
                    <button
                      type="button"
                      className="faq-question"
                      onClick={() => setOpenFaq(active ? null : idx)}
                    >
                      <span>{item.q}</span>
                      <ExpandMoreIcon
                        className={`faq-arrow ${active ? "rotated" : ""}`}
                      />
                    </button>
                    {active && <p className="faq-answer">{item.a}</p>}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Bottom CTA Banner */}
      <section className="bottom-cta-section">
        <div className="section-inner">
          <div className="cta-banner">
            <div className="cta-copy">
              <span className="cta-pill">Get Started Today</span>
              <h2>Ready to hire top talent or launch your freelance services?</h2>
              <p>
                Explore hundreds of service possibilities or create your seller
                profile in minutes.
              </p>
            </div>
            <div className="cta-actions">
              <Link to="/gigs" className="cta-primary">
                Find Services
              </Link>
              <Link
                to={currentUser?.isSeller ? "/add" : "/register?seller=true"}
                className="cta-secondary"
              >
                {currentUser?.isSeller ? "Create a Gig" : "Become a Seller"}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
