import React, { useState, useEffect, useCallback } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';

// --- Helper: Country & Currency Data (Rich, with Flags) ---
const COUNTRY_CURRENCIES = [
  { country: "United States", code: "USD", flag: "🇺🇸", name: "US Dollar" },
  { country: "Eurozone", code: "EUR", flag: "🇪🇺", name: "Euro" },
  { country: "United Kingdom", code: "GBP", flag: "🇬🇧", name: "British Pound" },
  { country: "Japan", code: "JPY", flag: "🇯🇵", name: "Japanese Yen" },
  { country: "India", code: "INR", flag: "🇮🇳", name: "Indian Rupee" },
  { country: "Canada", code: "CAD", flag: "🇨🇦", name: "Canadian Dollar" },
  { country: "Australia", code: "AUD", flag: "🇦🇺", name: "Australian Dollar" },
  { country: "Switzerland", code: "CHF", flag: "🇨🇭", name: "Swiss Franc" },
  { country: "China", code: "CNY", flag: "🇨🇳", name: "Chinese Yuan" },
  { country: "Pakistan", code: "PKR", flag: "🇵🇰", name: "Pakistani Rupee" },
  { country: "UAE", code: "AED", flag: "🇦🇪", name: "UAE Dirham" },
  { country: "Saudi Arabia", code: "SAR", flag: "🇸🇦", name: "Saudi Riyal" },
  { country: "Turkey", code: "TRY", flag: "🇹🇷", name: "Turkish Lira" },
  { country: "Brazil", code: "BRL", flag: "🇧🇷", name: "Brazilian Real" },
  { country: "South Africa", code: "ZAR", flag: "🇿🇦", name: "South African Rand" },
];

const CurrencyExchange = () => {
  // --- State ---
  const [amount, setAmount] = useState(1);
  const [fromCurrency, setFromCurrency] = useState('USD');
  const [toCurrency, setToCurrency] = useState('EUR');
  const [exchangeRate, setExchangeRate] = useState(null);
  const [historicalData, setHistoricalData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // --- API Calls ---
  // 1. Fetch current exchange rate
  const fetchCurrentRate = useCallback(async () => {
    if (!fromCurrency || !toCurrency) return;
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`https://api.exchangerate-api.com/v4/latest/${fromCurrency}`);
      if (!response.ok) throw new Error('Network response was not ok');
      const data = await response.json();
      const rate = data.rates[toCurrency];
      if (!rate) throw new Error(`Rate for ${toCurrency} not found`);
      setExchangeRate(rate);
    } catch (err) {
      setError(err.message);
      setExchangeRate(null);
    } finally {
      setLoading(false);
    }
  }, [fromCurrency, toCurrency]);

  // 2. Generate Historical Data (Simulated, as free tier lacks history)
  // Creates a realistic 30-day trend based on current rate.
  const generateHistoricalData = useCallback((currentRate) => {
    const data = [];
    const today = new Date();
    for (let i = 29; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);
      // Simulate daily fluctuations: random walk between -2% and +2%
      const volatility = (Math.random() - 0.5) * 0.04;
      const rate = currentRate * (1 + volatility);
      data.push({
        date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        rate: parseFloat(rate.toFixed(4)),
      });
    }
    setHistoricalData(data);
  }, []);

  // Fetch rate whenever from/to currency changes
  useEffect(() => {
    fetchCurrentRate();
  }, [fetchCurrentRate]);

  // Generate historical chart when exchange rate updates
  useEffect(() => {
    if (exchangeRate) {
      generateHistoricalData(exchangeRate);
    }
  }, [exchangeRate, generateHistoricalData]);

  // --- Handlers ---
  const handleAmountChange = (e) => {
    const value = parseFloat(e.target.value);
    setAmount(isNaN(value) ? 0 : value);
  };

  const swapCurrencies = () => {
    setFromCurrency(toCurrency);
    setToCurrency(fromCurrency);
    setAmount(1); // Reset amount on swap for clarity
  };

  const convertedAmount = exchangeRate ? (amount * exchangeRate).toFixed(4) : '--';

  return (
    <div style={styles.container}>
      <div style={styles.glassCard}>
        <h1 style={styles.title}>💱 Currency Exchange Hub</h1>
        
        {/* Currency Converter Controls */}
        <div style={styles.converterRow}>
          {/* Amount Input */}
          <div style={styles.inputGroup}>
            <label style={styles.label}>Amount</label>
            <input
              type="number"
              value={amount}
              onChange={handleAmountChange}
              style={styles.input}
              min="0"
              step="0.01"
            />
          </div>

          {/* From Currency */}
          <div style={styles.selectGroup}>
            <label style={styles.label}>From</label>
            <div style={styles.selectWrapper}>
              <select
                value={fromCurrency}
                onChange={(e) => setFromCurrency(e.target.value)}
                style={styles.select}
              >
                {COUNTRY_CURRENCIES.map(curr => (
                  <option key={curr.code} value={curr.code}>
                    {curr.flag} {curr.code} - {curr.country}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Swap Button */}
          <button onClick={swapCurrencies} style={styles.swapButton} title="Swap currencies">
            🔄
          </button>

          {/* To Currency */}
          <div style={styles.selectGroup}>
            <label style={styles.label}>To</label>
            <div style={styles.selectWrapper}>
              <select
                value={toCurrency}
                onChange={(e) => setToCurrency(e.target.value)}
                style={styles.select}
              >
                {COUNTRY_CURRENCIES.map(curr => (
                  <option key={curr.code} value={curr.code}>
                    {curr.flag} {curr.code} - {curr.country}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Result Display */}
          <div style={styles.resultGroup}>
            <label style={styles.label}>Converted Amount</label>
            <div style={styles.resultBox}>
              {loading ? '...' : `${convertedAmount} ${toCurrency}`}
            </div>
          </div>
        </div>

        {/* Error Display */}
        {error && <div style={styles.error}>⚠️ Error: {error}. Please try again.</div>}
        
        {/* Live Rate Info */}
        {exchangeRate && !loading && (
          <div style={styles.liveRate}>
            💡 Live Rate: 1 {fromCurrency} = {exchangeRate.toFixed(4)} {toCurrency}
          </div>
        )}

        {/* Line Chart Section */}
        <div style={styles.chartContainer}>
          <h2 style={styles.chartTitle}>📈 30-Day Trend: {fromCurrency} → {toCurrency}</h2>
          {historicalData.length > 0 ? (
            <ResponsiveContainer width="100%" height={400}>
              <LineChart data={historicalData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} interval="preserveStartEnd" />
                <YAxis 
                  domain={['auto', 'auto']} 
                  tickFormatter={(value) => value.toFixed(4)}
                  width={80}
                />
                <Tooltip 
                  formatter={(value) => value.toFixed(4)}
                  labelFormatter={(label) => `Date: ${label}`}
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 2px 8px rgba(0,0,0,0.15)' }}
                />
                <Legend />
                <Line 
                  type="monotone" 
                  dataKey="rate" 
                  stroke="#8884d8" 
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 6 }}
                  name={`Exchange Rate (${fromCurrency}/${toCurrency})`}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div style={styles.loadingChart}>Loading chart data...</div>
          )}
          <p style={styles.chartNote}>
            *Historical trend is simulated based on the current rate. For real historical data, consider upgrading to a paid API plan.
          </p>
        </div>
      </div>
    </div>
  );
};

// --- Modern, Responsive Styles (CSS-in-JS) ---
const styles = {
  container: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    padding: '40px 20px',
    fontFamily: "'Inter', 'Segoe UI', sans-serif",
  },
  glassCard: {
    maxWidth: '1300px',
    margin: '0 auto',
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    backdropFilter: 'blur(10px)',
    borderRadius: '32px',
    padding: '30px',
    boxShadow: '0 25px 45px rgba(0,0,0,0.2)',
    transition: 'all 0.3s ease',
  },
  title: {
    textAlign: 'center',
    fontSize: '2.5rem',
    fontWeight: '800',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    marginBottom: '30px',
  },
  converterRow: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '20px',
    alignItems: 'flex-end',
    justifyContent: 'center',
    marginBottom: '30px',
  },
  inputGroup: {
    flex: '1 1 150px',
    minWidth: '120px',
  },
  selectGroup: {
    flex: '1 1 200px',
    minWidth: '180px',
  },
  resultGroup: {
    flex: '1 1 180px',
    minWidth: '160px',
  },
  label: {
    display: 'block',
    marginBottom: '8px',
    fontWeight: '600',
    color: '#4a5568',
    fontSize: '0.85rem',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  input: {
    width: '100%',
    padding: '12px 15px',
    fontSize: '1rem',
    border: '2px solid #e2e8f0',
    borderRadius: '16px',
    transition: 'all 0.3s',
    outline: 'none',
    backgroundColor: 'white',
    boxSizing: 'border-box',
  },
  select: {
    width: '100%',
    padding: '12px 15px',
    fontSize: '1rem',
    border: '2px solid #e2e8f0',
    borderRadius: '16px',
    backgroundColor: 'white',
    cursor: 'pointer',
    outline: 'none',
    fontFamily: 'inherit',
  },
  selectWrapper: {
    width: '100%',
  },
  swapButton: {
    backgroundColor: '#667eea',
    border: 'none',
    borderRadius: '50%',
    width: '48px',
    height: '48px',
    fontSize: '1.5rem',
    cursor: 'pointer',
    transition: 'transform 0.2s, background 0.2s',
    boxShadow: '0 4px 10px rgba(0,0,0,0.1)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '4px',
  },
  resultBox: {
    padding: '12px 15px',
    fontSize: '1.1rem',
    fontWeight: '700',
    color: '#2d3748',
    backgroundColor: '#f7fafc',
    borderRadius: '16px',
    border: '2px solid #e2e8f0',
    minHeight: '48px',
    display: 'flex',
    alignItems: 'center',
    wordBreak: 'break-all',
  },
  liveRate: {
    textAlign: 'center',
    padding: '12px',
    backgroundColor: '#e9f5ff',
    borderRadius: '20px',
    marginBottom: '30px',
    fontSize: '0.9rem',
    color: '#2c5282',
    fontWeight: '500',
  },
  error: {
    textAlign: 'center',
    padding: '12px',
    backgroundColor: '#fed7d7',
    borderRadius: '20px',
    marginBottom: '20px',
    color: '#c53030',
    fontWeight: '500',
  },
  chartContainer: {
    marginTop: '20px',
    padding: '20px',
    backgroundColor: '#ffffff',
    borderRadius: '24px',
    boxShadow: '0 8px 20px rgba(0,0,0,0.05)',
  },
  chartTitle: {
    fontSize: '1.4rem',
    fontWeight: '600',
    marginBottom: '20px',
    color: '#2d3748',
    textAlign: 'center',
  },
  loadingChart: {
    height: '400px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#718096',
  },
  chartNote: {
    fontSize: '0.75rem',
    textAlign: 'center',
    color: '#a0aec0',
    marginTop: '15px',
  },
};

export default CurrencyExchange;