import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useSearchParams } from 'react-router-dom';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000';

function Success() {
  const [searchParams] = useSearchParams();
  const [saved, setSaved] = useState(false);

  const handleSavePayment = async () => {
    console.log('Save payment button clicked');
    
    const transactionId = `txn_${Date.now()}`;
    const priceId = sessionStorage.getItem('currentPriceId') || 'test_price_id';
    
    const paymentData = {
      transaction_id: transactionId,
      price_id: priceId,
      customer_email: 'test@example.com',
      amount: 400,
      currency: 'USD',
      status: 'completed',
      paddle_response: { test: true }
    };

    console.log('Saving payment:', paymentData);

    try {
      const response = await axios.post(`${API_URL}/api/payments`, paymentData);
      console.log('Payment saved successfully:', response.data);
      setSaved(true);
      alert('Payment saved to database!');
    } catch (err) {
      console.error('Error saving payment:', err);
      alert('Error: ' + (err.response?.data?.error || err.message));
    }
  };

  useEffect(() => {
    console.log('Success page loaded');
    console.log('URL:', window.location.href);
  }, []);

  return (
    <div style={{padding: '40px', textAlign: 'center'}}>
      <h1>Payment Successful! 🎉</h1>
      <p>Thank you for your purchase.</p>
      
      <div style={{marginTop: '30px'}}>
        <button 
          onClick={handleSavePayment}
          disabled={saved}
          style={{
            padding: '15px 30px',
            fontSize: '16px',
            backgroundColor: saved ? '#6c757d' : '#28a745',
            color: 'white',
            border: 'none',
            borderRadius: '5px',
            cursor: saved ? 'not-allowed' : 'pointer',
            marginRight: '10px'
          }}
        >
          {saved ? '✓ Saved to Database' : 'Save Payment to Database'}
        </button>
        
        <button 
          onClick={() => window.location.href = '/'}
          style={{
            padding: '15px 30px',
            fontSize: '16px',
            backgroundColor: '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '5px',
            cursor: 'pointer'
          }}
        >
          Return to Home
        </button>
      </div>
      
      <div style={{marginTop: '40px', padding: '20px', backgroundColor: '#f8f9fa', borderRadius: '5px', textAlign: 'left', maxWidth: '600px', margin: '40px auto'}}>
        <h3 style={{fontSize: '16px', marginBottom: '15px'}}>Debug Info:</h3>
        <p style={{fontSize: '14px', margin: '5px 0'}}><strong>URL:</strong> {window.location.href}</p>
        <p style={{fontSize: '14px', margin: '5px 0'}}><strong>Price ID:</strong> {sessionStorage.getItem('currentPriceId') || 'None found'}</p>
        <p style={{fontSize: '14px', margin: '5px 0'}}><strong>Status:</strong> {saved ? '✓ Saved to database' : 'Not saved yet'}</p>
      </div>
    </div>
  );
}

export default Success;
