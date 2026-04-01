import React, { useEffect, useState } from 'react';
import ResortCard from '../components/ResortCard';

const Destinations = () => {
  const [resorts, setResorts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetch('http://localhost:5000/api/resorts')
      .then((res) => res.json())
      .then((data) => setResorts(data))
      .catch((err) => console.error('Failed to fetch resorts', err));
  }, []);

  const filteredResorts = resorts.filter(resort => 
    resort.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    resort.location.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <main className="destinations-page page-container">
      <div className="container">
        <header className="page-header">
          <h1>Explore Destinations</h1>
          <p>Find your perfect getaway from our exclusive collection.</p>
          <div className="search-bar">
            <input 
              type="text" 
              placeholder="Search by name or location..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>
        </header>

        <div className="resort-grid">
          {filteredResorts.length > 0 ? (
            filteredResorts.map(resort => (
              <ResortCard key={resort.id} resort={resort} />
            ))
          ) : (
            <div className="no-results">
              <p>No resorts found matching your search criteria.</p>
            </div>
          )}
        </div>
      </div>
    </main>
  );
};

export default Destinations;
