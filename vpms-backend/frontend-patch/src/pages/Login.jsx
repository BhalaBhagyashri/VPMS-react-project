import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { ROLE_LIST, ROLES } from '../data/mockData.js';
import { api } from '../client.js';
import mdlLogo from "../assets/mdl-logo.png"; 
export default function Login() {
  const [roleKey, setRoleKey] = useState('contractor');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [otpStage, setOtpStage] = useState(false);
  const [otp, setOtp] = useState('');
  const [otpToken, setOtpToken] = useState('');
  const [devOtp, setDevOtp] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const role = ROLES[roleKey];

  const submitCredentials = async (e) => {
    e.preventDefault();
    if (!username.trim() || !password) {
      setError('Enter your registered username/email and password.');
      return;
    }
    setError('');
    setBusy(true);
    try {
      const d = await api('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ roleKey, username: username.trim(), password }),
      });
      setOtpToken(d.otpToken);
      setDevOtp(d.devOtp || ''); // only present when the API runs in development mode
      setOtpStage(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const submitOtp = async (e) => {
    e.preventDefault();
    if (otp.trim().length < 6) {
      setError('Enter the 6-digit OTP sent to your registered email.');
      return;
    }
    setError('');
    setBusy(true);
    try {
      const d = await api('/auth/verify-otp', {
        method: 'POST',
        body: JSON.stringify({ otpToken, otp: otp.trim() }),
      });
      login(d.token, d.user);
      navigate('/app/home');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex bg-navy-950">
      {/* Left hero panel */}
      <div className="hidden lg:flex flex-col justify-between w-1/2 px-14 py-12 relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.06]" style={{
          backgroundImage: 'repeating-linear-gradient(90deg, transparent, transparent 39px, #C9A227 39px, #C9A227 40px)'
        }} />
        <div className="relative">
          <div className="flex items-center gap-2 text-white">
            <div className="w-8 h-8 rounded-sm bg-gold flex items-center justify-center text-navy-950 font-display font-bold">  <img
                        src={mdlLogo}
                        alt="MDL Logo"
                        className="w-25 h-15 rounded-full bg-white p-1 object-contain"
                      /></div>
            <span className="font-display font-semibold tracking-wide">VPMS</span>
          </div>
        </div>

        <div className="relative">
          <h1 className="font-display text-5xl text-white leading-tight max-w-md">
            One credential, every gate,<br />every worker, every record.
          </h1>
          <p className="text-white/50 text-sm mt-4 max-w-sm">
            Digitised contractor onboarding, pass workflow, and attendance —
            operating on MDL's air-gapped intranet under CERT-In secure application guidelines.
          </p>

          {/* Signature element: e-Pass credential card */}
          <div className="mt-10 w-80 rounded-md bg-navy-800 border border-white/10 p-5 shadow-2xl">
            <div className="h-1 w-full bg-gradient-to-r from-gold via-gate to-gold rounded-full mb-4" />
            <div className="flex justify-between items-start">
              <div>
                <div className="text-[10px] uppercase tracking-[0.14em] text-white/40">Contract Worker e-Pass</div>
                <div className="text-white font-display text-lg mt-1">Mazagon Dock Shipbuilders</div>
                <div className="text-white/50 text-xs mt-0.5">Welder · Dry Dock 2</div>
              </div>
              <div className="w-12 h-12 rounded-sm bg-white/90 grid grid-cols-4 grid-rows-4 gap-[1px] p-1">
                {Array.from({ length: 16 }).map((_, i) => (
                  <div key={i} className={`${[1,2,4,6,9,11,13,14].includes(i) ? 'bg-navy-950' : 'bg-white/90'}`} />
                ))}
              </div>
            </div>
            <div className="mt-4 pt-3 border-t border-white/10 flex justify-between items-center">
              <span className="pass-id text-gold text-xs">PASS-WK-10231</span>
              <span className="text-[10px] text-white/40">Valid till 31-Jan-2027</span>
            </div>
          </div>
        </div>

        <div className="relative text-white/30 text-xs">
          Ministry of Defence · Mazagon Dock Shipbuilders Limited
        </div>
      </div>

      {/* Right form panel */}
      <div className="flex-1 flex items-center justify-center bg-fog-100 px-6">
        <div className="w-full max-w-sm">
          <div className="lg:hidden flex items-center gap-2 mb-8 justify-center">
            <div className="w-7 h-7 rounded-sm bg-gold flex items-center justify-center text-navy-950 font-display font-bold text-sm">V</div>
            <span className="font-display font-semibold text-navy-900">VPMS</span>
          </div>

          <div className="card p-7">
            <h2 className="font-display text-xl text-navy-900 mb-1">
              {otpStage ? 'Verify OTP' : 'Sign in'}
            </h2>
            <p className="text-sm text-steel-500 mb-6">
              {otpStage
                ? `Code sent to the contact on file for ${role.label}.`
                : 'Select your module and enter your registered credentials.'}
            </p>

            {!otpStage ? (
              <form onSubmit={submitCredentials} className="space-y-4">
                <div>
                  <label className="text-xs font-medium text-steel-500 mb-1 block">Login as</label>
                  <select
                    value={roleKey}
                    onChange={(e) => setRoleKey(e.target.value)}
                    className="input-field"
                  >
                    {ROLE_LIST.map((r) => (
                      <option key={r.key} value={r.key}>{r.label} — {r.group}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-steel-500 mb-1 block">Username or registered email</label>
                  <input
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder={`e.g. ${role.sampleUser}`}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-steel-500 mb-1 block">Password</label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="input-field"
                  />
                </div>
                {error && <p className="text-alertred text-xs">{error}</p>}
                <button type="submit" disabled={busy} className="btn-primary w-full">{busy ? 'Please wait…' : 'Continue'}</button>
                <p className="text-[11px] text-steel-500 text-center">
                  Two-factor OTP will be sent to your registered email/mobile.
                </p>
              </form>
            ) : (
              <form onSubmit={submitOtp} className="space-y-4">
                <div>
                  <label className="text-xs font-medium text-steel-500 mb-1 block">6-digit OTP</label>
                  <input
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    placeholder="••••••"
                    className="input-field pass-id text-center text-lg"
                    maxLength={6}
                  />
                </div>
                {devOtp && <p className="text-[11px] text-steel-500 text-center">Dev mode OTP: <span className="pass-id">{devOtp}</span></p>}
                {error && <p className="text-alertred text-xs">{error}</p>}
                <button type="submit" disabled={busy} className="btn-primary w-full">{busy ? 'Verifying…' : 'Verify &amp; Sign in'}</button>
                <button type="button" onClick={() => setOtpStage(false)} className="btn-ghost w-full text-center">
                  ← Back
                </button>
              </form>
            )}
          </div>
         
        </div>
      </div>
    </div>
  );
}
