import React from 'react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../../constants/routes';

export default function Error() {
  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#f5f6f7',
        padding: '20px',
      }}
    >
      <div
        style={{
          textAlign: 'center',
          maxWidth: '500px',
          backgroundColor: 'white',
          padding: '40px',
          borderRadius: '8px',
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
        }}
      >
        <div
          style={{
            fontSize: '72px',
            fontWeight: '800',
            color: '#ffbf00',
            marginBottom: '20px',
          }}
        >
          404
        </div>
        <h2
          style={{
            fontSize: '24px',
            fontWeight: '700',
            color: '#333',
            marginBottom: '15px',
          }}
        >
          Oops! Page Not Found
        </h2>
        <p
          style={{
            fontSize: '16px',
            color: '#666',
            marginBottom: '30px',
            lineHeight: '1.6',
          }}
        >
          You have tried to access something that does not exist.
          The page you're looking for might have been removed or is temporarily unavailable.
        </p>
        <Link
          to={ROUTES.HOME}
          style={{
            display: 'inline-block',
            padding: '12px 30px',
            backgroundColor: '#ffbf00',
            color: 'white',
            textDecoration: 'none',
            borderRadius: '4px',
            fontWeight: '700',
            fontSize: '14px',
            transition: 'background-color 0.3s',
          }}
          onMouseOver={(e) => (e.target.style.backgroundColor = '#ff9f00')}
          onMouseOut={(e) => (e.target.style.backgroundColor = '#ffbf00')}
        >
          Go Back Home
        </Link>
      </div>
    </div>
  );
}

