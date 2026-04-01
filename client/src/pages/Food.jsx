import React, { useState } from 'react';
import '../index.css';

const FOOD_DATA = [
    {
        id: 1,
        name: "Ocean's Catch",
        image: "https://images.unsplash.com/photo-1544148103-0773bf10d330?auto=format&fit=crop&q=80&w=800",
        cuisine: "Seafood & Grill",
        rating: "4.8",
        description: "Experience the freshest catch of the day with our signature grilled platters and oceanfront dining view.",
        menu: [
            { dish: "Grilled Lobster Tail", price: "₹2,500", desc: "Served with garlic butter and asparagus" },
            { dish: "Pan Seared Scallops", price: "₹1,800", desc: "With caramelized lemon drizzle" },
            { dish: "Classic Fish & Chips", price: "₹900", desc: "Fresh cod in crispy beer batter" }
        ]
    },
    {
        id: 2,
        name: "Spice Route authentic",
        image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&q=80&w=800",
        cuisine: "Authentic Indian",
        rating: "4.6",
        description: "A culinary journey through India's rich spice heritage, featuring generations-old traditional recipes.",
        menu: [
            { dish: "Murgh Makhani (Butter Chicken)", price: "₹750", desc: "Slow-cooked in robust tomato gravy" },
            { dish: "Tandoori Platter", price: "₹1,200", desc: "Assorted kebabs with mint chutney" },
            { dish: "Garlic Naan Basket", price: "₹250", desc: "Freshly baked in traditional clay oven" }
        ]
    },
    {
        id: 3,
        name: "La Dolce Vita",
        image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&q=80&w=800",
        cuisine: "Italian Fine Dining",
        rating: "4.9",
        description: "Classic Italian culinary arts featuring wood-fired pizzas, handmade pastas, and vintage wines.",
        menu: [
            { dish: "Truffle Mushroom Risotto", price: "₹1,100", desc: "Arborio rice cooked in wild mushroom and truffle essence" },
            { dish: "Margherita Wood-fired Pizza", price: "₹850", desc: "Fresh basil, san marzano tomatoes" },
            { dish: "Tiramisu Classico", price: "₹500", desc: "Authentic espresso-soaked ladyfingers" }
        ]
    },
    {
        id: 4,
        name: "Zen Garden Sushi",
        image: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&q=80&w=800",
        cuisine: "Japanese Contemporary",
        rating: "4.7",
        description: "Masterfully crafted sushi and modern Japanese delicacies in a tranquil, minimalist setting.",
        menu: [
            { dish: "Dragon Roll", price: "₹1,400", desc: "Eel and cucumber topped with avocado" },
            { dish: "Salmon Sashimi", price: "₹1,200", desc: "Premium fresh cuts with wasabi" },
            { dish: "Miso Soup", price: "₹350", desc: "Traditional dashi stock with tofu" }
        ]
    }
];

const Food = ({ user }) => {
    const [selectedRestaurant, setSelectedRestaurant] = useState(null);
    const [bookingDetails, setBookingDetails] = useState(null);
    const [guests, setGuests] = useState(2);
    const [date, setDate] = useState('');
    const [time, setTime] = useState('19:00');

    const openBooking = (food) => {
        if (!user) {
            alert("Please login to book a table!");
            return;
        }
        setBookingDetails(food);
    };

    const handleBookTable = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch('http://localhost:5000/api/dining/book', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    userId: user.id, 
                    restaurantName: bookingDetails.name, 
                    date, 
                    time, 
                    guests 
                })
            });
            if (res.ok) {
                alert(`Table booked successfully at ${bookingDetails.name}!`);
                setBookingDetails(null);
            } else {
                alert("Failed to book table.");
            }
        } catch (err) {
            console.error(err);
            alert("Error booking table.");
        }
    };

    return (
        <div className="destinations-page page-container">
            <h1 className="page-title">Dining & Local Flavors</h1>
            <p className="page-subtitle">Savor world-class culinary experiences curated just for you.</p>

            <div className="experiences-grid">
                {FOOD_DATA.map(food => (
                    <div key={food.id} className="experience-card">
                        <div className="experience-image-wrapper">
                            <img src={food.image} alt={food.name} className="experience-image" />
                            <div className="experience-badge" style={{ background: 'var(--accent-color)', color: 'var(--bg-color)' }}>
                                ★ {food.rating}
                            </div>
                        </div>
                        <div className="experience-details">
                            <h3 className="experience-title">{food.name}</h3>
                            <p className="experience-meta" style={{ fontWeight: 'bold', color:'var(--accent-color)' }}>{food.cuisine}</p>
                            <p className="experience-desc" style={{ marginTop: '10px' }}>{food.description}</p>
                            <div style={{ display: 'flex', gap: '15px', marginTop: 'auto' }}>
                                <button className="book-btn" onClick={() => setSelectedRestaurant(food)}>
                                    View Menu
                                </button>
                                <button className="book-btn" style={{borderColor:'var(--primary-color)', color:'var(--primary-color)'}} onClick={() => openBooking(food)}>
                                    Book Table
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {selectedRestaurant && (
                <div className="modal-overlay" onClick={() => setSelectedRestaurant(null)}>
                    <div className="modal-content" onClick={e => e.stopPropagation()} style={{maxWidth: '600px', width: '90%'}}>
                        <button className="close-btn" onClick={() => setSelectedRestaurant(null)}>×</button>
                        <h2 className="gold-accent" style={{marginBottom: '5px'}}>{selectedRestaurant.name} Menu</h2>
                        <p style={{color: 'var(--text-muted)', marginBottom: '25px'}}>{selectedRestaurant.cuisine}</p>
                        
                        <div className="menu-list">
                            {selectedRestaurant.menu.map((item, index) => (
                                <div key={index} style={{
                                    display: 'flex', 
                                    justifyContent:'space-between', 
                                    padding:'15px 0',
                                    borderBottom: index < selectedRestaurant.menu.length - 1 ? '1px solid #eee' : 'none'
                                }}>
                                    <div style={{flex: 1}}>
                                        <h4 style={{fontSize: '1.2rem', color: 'var(--primary-color)'}}>{item.dish}</h4>
                                        <p style={{fontSize: '0.9rem', color: 'var(--text-muted)', marginTop:'5px'}}>{item.desc}</p>
                                    </div>
                                    <div style={{fontWeight: 'bold', fontSize: '1.2rem', color: 'var(--accent-color)'}}>
                                        {item.price}
                                    </div>
                                </div>
                            ))}
                        </div>
                        <button className="btn-primary btn-block" style={{marginTop:'25px'}} onClick={() => setSelectedRestaurant(null)}>Close Menu</button>
                    </div>
                </div>
            )}

            {bookingDetails && (
                <div className="modal-overlay" onClick={() => setBookingDetails(null)}>
                    <div className="modal-content" onClick={e => e.stopPropagation()} style={{maxWidth: '400px', width: '90%'}}>
                        <button className="close-btn" onClick={() => setBookingDetails(null)}>×</button>
                        <h2 className="gold-accent" style={{marginBottom: '15px'}}>Book Table</h2>
                        <h3 style={{marginBottom: '20px', color: 'var(--primary-color)'}}>{bookingDetails.name}</h3>
                        
                        <form onSubmit={handleBookTable} style={{display: 'flex', flexDirection: 'column', gap: '15px'}}>
                            <div>
                                <label style={{display:'block', marginBottom:'5px', color:'var(--text-muted)'}}>Date</label>
                                <input type="date" required value={date} onChange={e => setDate(e.target.value)} style={{width: '100%', padding: '10px', borderRadius: '5px', border: '1px solid #ccc'}} />
                            </div>
                            <div>
                                <label style={{display:'block', marginBottom:'5px', color:'var(--text-muted)'}}>Time</label>
                                <input type="time" required value={time} onChange={e => setTime(e.target.value)} style={{width: '100%', padding: '10px', borderRadius: '5px', border: '1px solid #ccc'}} />
                            </div>
                            <div>
                                <label style={{display:'block', marginBottom:'5px', color:'var(--text-muted)'}}>Number of Guests</label>
                                <input type="number" min="1" max="20" required value={guests} onChange={e => setGuests(e.target.value)} style={{width: '100%', padding: '10px', borderRadius: '5px', border: '1px solid #ccc'}} />
                            </div>
                            <button type="submit" className="btn-primary btn-block" style={{marginTop:'10px'}}>Confirm Booking</button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Food;
