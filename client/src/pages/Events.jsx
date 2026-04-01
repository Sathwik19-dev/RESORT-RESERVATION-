import React from 'react';
import { useNavigate } from 'react-router-dom';
import '../index.css';

const EVENTS_DATA = [
    {
        id: 1,
        name: "Morning Yoga & Meditation",
        image: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&q=80&w=800",
        timing: "07:00 AM - 08:30 AM",
        description: "Start your day with tranquility by the beach under the guidance of our expert Zen master."
    },
    {
        id: 2,
        name: "Ocean Deep Scuba Dive",
        image: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&q=80&w=800",
        timing: "09:00 AM - 12:00 PM",
        description: "Explore vibrant coral reefs and majestic marine life with certified PADI instructors."
    },
    {
        id: 3,
        name: "Royal Spa Session",
        image: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&q=80&w=800",
        timing: "02:00 PM - 05:00 PM",
        description: "A restorative deep-tissue Ayurvedic massage using exclusive organic essential oils."
    },
    {
        id: 4,
        name: "Live Jazz & Wine Tasting",
        image: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&q=80&w=800",
        timing: "07:30 PM - 10:30 PM",
        description: "A spectacular evening of live vintage jazz paired with a curated selection of global wines."
    }
];

const Events = ({ user }) => {
    const navigate = useNavigate();

    const handleInquire = async (event) => {
        if (!user) {
            alert("Please login to book an event!");
            navigate('/login');
            return;
        }
        try {
            const res = await fetch('http://localhost:5000/api/events/book', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId: user.id, eventName: event.name, timing: event.timing })
            });
            if (res.ok) {
                alert(`Successfully booked: ${event.name}`);
            } else {
                alert("Failed to book event.");
            }
        } catch (err) {
            console.error(err);
            alert("Error booking event.");
        }
    };

    return (
        <div className="destinations-page page-container">
            <h1 className="page-title">Curated Experiences</h1>
            <p className="page-subtitle">Elevate your stay with our signature events and activities.</p>

            <div className="experiences-grid">
                {EVENTS_DATA.map(event => (
                    <div key={event.id} className="experience-card">
                        <div className="experience-image-wrapper">
                            <img src={event.image} alt={event.name} className="experience-image" />
                        </div>
                        <div className="experience-details">
                            <h3 className="experience-title">{event.name}</h3>
                            <p className="experience-meta" style={{ fontWeight: 'bold', color:'var(--accent-color)' }}>{event.timing}</p>
                            <p className="experience-desc" style={{ marginTop: '10px', marginBottom: '15px' }}>{event.description}</p>
                            
                            <button className="book-btn" onClick={() => handleInquire(event)}>
                                Inquire Now
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Events;
