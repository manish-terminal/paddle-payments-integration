import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { initializePaddle } from '@paddle/paddle-js';
import './App.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000';

function App() {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [paddle, setPaddle] = useState(null);

  useEffect(() => {
    fetchPlans();
    
    // Initialize Paddle
    const initPaddle = async () => {
      const token = process.env.REACT_APP_PADDLE_CLIENT_TOKEN;
      if (!token) {
        console.warn('Paddle token not found');
        return;
      }

      try {
        const paddleInstance = await initializePaddle({
          environment: 'sandbox',
          token: token
        });
        
        if (paddleInstance) {
          setPaddle(paddleInstance);
          console.log('Paddle initialized successfully');
        }
      } catch (err) {
        console.error('Error initializing Paddle:', err);
      }
    };

    initPaddle();
  }, []);

  const fetchPlans = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_URL}/api/plans`);
      setPlans(response.data.data);
      setError(null);
    } catch (err) {
      setError('Failed to fetch subscription plans. Please try again later.');
      console.error('Error fetching plans:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatAmount = (amount) => {
    return (parseInt(amount) / 100).toFixed(2);
  };

  const formatInterval = (interval) => {
    if (!interval) return 'One-time';
    return interval === 'month' ? 'per month' : interval === 'year' ? 'per year' : `per ${interval}`;
  };

  const handlePurchase = async (priceId) => {
    if (!paddle) {
      setError('Paddle not initialized. Please wait...');
      return;
    }

    try {
      setProcessing(true);
      setError(null);

      await paddle.Checkout.open({
        items: [{ priceId }],
        customer: {
          email: 'test@example.com',
        },
        successUrl: 'http://localhost:3001/success',
        cancelUrl: 'http://localhost:3001/cancel',
      });

      // Reset processing state after a delay
      setTimeout(() => setProcessing(false), 2000);
    } catch (err) {
      console.error('Checkout error:', err);
      setError('Failed to open checkout. Please try again.');
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="app">
        <div className="loading">Loading subscription plans...</div>
      </div>
    );
  }

  if (error && !plans.length) {
    return (
      <div className="app">
        <div className="error">{error}</div>
        <button onClick={fetchPlans}>Retry</button>
      </div>
    );
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>Subscription Plans</h1>
        <p>Choose the perfect plan for your needs</p>
      </header>

      {error && plans.length > 0 && (
        <div className="error-message">{error}</div>
      )}

      <div className="plans-container">
        {plans.map((plan) => (
          <div key={plan.product_id} className="plan-card">
            <div className="plan-header">
              <h2>{plan.name}</h2>
              <p className="plan-description">{plan.description}</p>
            </div>
            
            <div className="plan-prices">
              {plan.prices.length > 0 ? (
                plan.prices.map((price) => (
                  <div key={price.price_id} className="price-item">
                    <div className="price-amount">
                      <span className="currency">{price.currency === 'USD' ? '$' : price.currency}</span>
                      <span className="amount">{formatAmount(price.amount)}</span>
                    </div>
                    <div className="price-interval">{formatInterval(price.interval)}</div>
                  </div>
                ))
              ) : (
                <div className="no-pricing">Pricing not available</div>
              )}
            </div>

            <div className="plan-footer">
              {plan.prices.length > 0 ? (
                <>
                  {plan.prices.length === 1 ? (
                    <button 
                      className="select-button" 
                      onClick={() => handlePurchase(plan.prices[0].price_id)}
                      disabled={processing}
                    >
                      {processing ? 'Processing...' : 'Select Plan'}
                    </button>
                  ) : (
                    <div className="multi-price-buttons">
                      {plan.prices.map((price) => (
                        <button 
                          key={price.price_id}
                          className="select-button price-button"
                          onClick={() => handlePurchase(price.price_id)}
                          disabled={processing}
                        >
                          {processing ? 'Processing...' : `Buy ${formatInterval(price.interval)}`}
                        </button>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <button className="select-button" disabled>No Pricing Available</button>
              )}
            </div>
          </div>
        ))}

        {plans.length === 0 && (
          <div className="no-plans">No subscription plans available at the moment.</div>
        )}
      </div>
    </div>
  );
}

export default App;
