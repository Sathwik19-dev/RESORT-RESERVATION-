import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import ResortCard from '../components/ResortCard';

const Home = () => {
  const [featuredResorts, setFeaturedResorts] = useState([]);

  useEffect(() => {
    fetch('http://localhost:5000/api/resorts')
      .then((res) => res.json())
      .then((data) => setFeaturedResorts(data.slice(0, 3)))
      .catch((err) => console.error('Failed to fetch resorts', err));
  }, []);

  return (
    <main>
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-overlay">
          <div className="hero-content">
            <h1>Experience Royal India</h1>
            <p>From the majestic palaces of Rajasthan to the serene backwaters of Kerala, discover the true essence of luxury tailored just for you.</p>
            <div className="hero-buttons">
              <Link to="/booking" className="btn-primary hero-btn">Book Your Stay</Link>
              <Link to="/destinations" className="btn-outline hero-btn-outline">Explore Destinations</Link>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Resorts */}
      <section className="section featured-section">
        <div className="container">
          <div className="section-header">
            <h2>Our Signature Properties</h2>
            <p>Handpicked Indian destinations curated for the perfect escape.</p>
          </div>
          <div className="resort-grid">
            {featuredResorts.length > 0 ? (
              featuredResorts.map(resort => (
                <ResortCard key={resort.id} resort={resort} />
              ))
            ) : (
              <p>Loading premium properties...</p>
            )}
          </div>
          <div className="view-all-wrapper">
            <Link to="/destinations" className="btn-secondary view-all-btn">View All Destinantions</Link>
          </div>
        </div>
      </section>
      
      {/* Features/Stats Section to make it look advanced */}
      <section className="section stats-section">
        <div className="container stats-container">
          <div className="stat-box">
            <h3>15+</h3>
            <p>Luxury Properties</p>
          </div>
          <div className="stat-box">
            <h3>10k+</h3>
            <p>Happy Guests</p>
          </div>
          <div className="stat-box">
            <h3>4.9/5</h3>
            <p>Average Rating</p>
          </div>
          <div className="stat-box">
            <h3>24/7</h3>
            <p>Concierge Service</p>
          </div>
        </div>
      </section>
    </main>
  );
};

export default Home;
