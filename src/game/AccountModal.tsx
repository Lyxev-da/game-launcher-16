// @ts-nocheck -- imported game code written for looser compiler settings
import { useState } from 'react';
import type { FormEvent } from 'react';
import { Sprite } from './Sprite';
import { CLOVER_SIZE } from './cloverSprite';
import { COIN_SIZE } from './coinSprite';
import { TOTAL_SLOTS } from './game';
import { playClick, playError, playSuccess } from './sound';
import { drawCloverSprite, drawCoinSprite } from './sprites';
import { listAccounts, loginAccount, logoutAccount, registerAccount } from './storage';
import type { AccountRecord, SaveSummary } from './storage';
import { USER_ICON_H, USER_ICON_W, drawUserIcon } from './uiSprites';

interface AccountModalProps {
  account: AccountRecord | null;
  summary: SaveSummary;
  inGame: boolean;
  onAuthChange: (account: AccountRecord | null, mode: 'login' | 'register' | 'logout') => void;
  onResetSave: () => void;
  onClose: () => void;
}

export function AccountModal({
  account,
  summary,
  inGame,
  onAuthChange,
  onResetSave,
  onClose,
}: AccountModalProps) {
  const existingAccounts = listAccounts();
  const [tab, setTab] = useState<'register' | 'login'>(() =>
    existingAccounts.length > 0 ? 'login' : 'register'
  );
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (tab === 'register') {
      const res = registerAccount(username, password);
      if (!res.ok) {
        playError();
        setError(res.error);
        return;
      }
      playSuccess();
      setUsername('');
      setPassword('');
      onAuthChange(res.account, 'register');
    } else {
      const res = loginAccount(username, password);
      if (!res.ok) {
        playError();
        setError(res.error);
        return;
      }
      playSuccess();
      setUsername('');
      setPassword('');
      onAuthChange(res.account, 'login');
    }
  };

  const handleSignOut = () => {
    playClick();
    logoutAccount();
    setConfirmReset(false);
    setTab('login');
    onAuthChange(null, 'logout');
  };

  const handleReset = () => {
    if (!confirmReset) {
      playClick();
      setConfirmReset(true);
      return;
    }
    playClick();
    setConfirmReset(false);
    onResetSave();
  };

  return (
    <div
      className="modal-backdrop z-50"
      onPointerDown={(e) => {
        if (e.target === e.currentTarget) {
          playClick();
          onClose();
        }
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-label="Account"
        className="account-window px-panel font-pixel"
      >
        <header className="account-header">
          <Sprite w={USER_ICON_W} h={USER_ICON_H} scale={2} draw={drawUserIcon} />
          <h2 className="text-[28px] leading-none font-bold">Account</h2>
          <button
            type="button"
            aria-label="Close account"
            onClick={() => {
              playClick();
              onClose();
            }}
            className="shop-close px-dark-button font-pixel ml-auto"
          >
            <svg viewBox="0 0 7 7" width="14" height="14" shapeRendering="crispEdges" aria-hidden="true">
              <path
                d="M0 0h2v1h1v1h1V1h1V0h2v2H6v1H5v1h1v1h1v2H5V6H4V5H3v1H2v1H0V5h1V4h1V3H1V2H0z"
                fill="currentColor"
              />
            </svg>
          </button>
        </header>

        <div className="account-body">
          {account ? (
            <div className="flex flex-col gap-4">
              <div className="account-profile-card">
                <div className="account-avatar">
                  <Sprite w={USER_ICON_W} h={USER_ICON_H} scale={2.5} draw={drawUserIcon} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm leading-none font-semibold text-[#5b4a33]">Signed In</p>
                  <p className="mt-1 truncate text-[28px] leading-none font-bold">{account.username}</p>
                  <p className="mt-1 text-sm leading-none text-[#24823f]">Auto-save active</p>
                </div>
              </div>

              <div className="account-stats">
                <div className="account-stat">
                  <Sprite w={COIN_SIZE} h={COIN_SIZE} scale={1.5} draw={drawCoinSprite} />
                  <div>
                    <span className="account-stat-label">Coins</span>
                    <b className="tabular-nums">${summary.money.toLocaleString()}</b>
                  </div>
                </div>
                <div className="account-stat">
                  <Sprite w={CLOVER_SIZE} h={CLOVER_SIZE} scale={1.5} draw={drawCloverSprite} />
                  <div>
                    <span className="account-stat-label">Luck</span>
                    <b className="text-[#24823f]">x{summary.luck.toFixed(1)}</b>
                  </div>
                </div>
                <div className="account-stat">
                  <span className="account-stat-badge" aria-hidden="true">
                    B
                  </span>
                  <div>
                    <span className="account-stat-label">Binder</span>
                    <b className="tabular-nums">
                      {summary.boundCount} / {TOTAL_SLOTS}
                    </b>
                  </div>
                </div>
                <div className="account-stat">
                  <span className="account-stat-badge account-stat-pack" aria-hidden="true">
                    P
                  </span>
                  <div>
                    <span className="account-stat-label">Packs Bought</span>
                    <b className="tabular-nums">{summary.packsBought}</b>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  playClick();
                  onClose();
                }}
                className="px-buy font-pixel w-full"
              >
                {inGame ? 'Back to Table' : 'Done'}
              </button>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="px-panel px-button font-pixel flex-1 py-2.5 text-lg leading-none font-semibold"
                >
                  Sign Out
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="px-danger-button font-pixel flex-1 py-2.5 text-lg leading-none font-semibold"
                >
                  {confirmReset ? 'Confirm Reset?' : 'Reset Save'}
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              <div className="account-tabs" role="tablist" aria-label="Account mode">
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === 'register'}
                  onClick={() => {
                    playClick();
                    setTab('register');
                    setError('');
                  }}
                  className={`account-tab font-pixel ${tab === 'register' ? 'is-active' : ''}`}
                >
                  Create Account
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === 'login'}
                  onClick={() => {
                    playClick();
                    setTab('login');
                    setError('');
                  }}
                  className={`account-tab font-pixel ${tab === 'login' ? 'is-active' : ''}`}
                >
                  Sign In
                </button>
              </div>

              <form onSubmit={handleSubmit} className="flex flex-col gap-3">
                <label className="flex flex-col gap-1.5">
                  <span className="text-base leading-none font-bold">Username</span>
                  <input
                    type="text"
                    name="username"
                    autoComplete="username"
                    maxLength={18}
                    value={username}
                    onChange={(e) => {
                      setUsername(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder="Pick a username"
                    className="px-input font-pixel"
                  />
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="text-base leading-none font-bold">Password</span>
                  <div className="flex items-stretch gap-2">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      name="password"
                      autoComplete={tab === 'register' ? 'new-password' : 'current-password'}
                      maxLength={40}
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (error) setError('');
                      }}
                      placeholder="Enter a password"
                      className="px-input font-pixel min-w-0 flex-1"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        playClick();
                        setShowPassword((v) => !v);
                      }}
                      className="px-dark-button font-pixel px-3 text-sm leading-none font-semibold"
                    >
                      {showPassword ? 'Hide' : 'Show'}
                    </button>
                  </div>
                </label>

                {error && (
                  <p role="alert" className="account-error">
                    {error}
                  </p>
                )}

                <button type="submit" className="px-buy font-pixel mt-1 w-full">
                  {tab === 'register' ? 'Create Account' : 'Sign In'}
                </button>
              </form>

              {tab === 'login' && existingAccounts.length > 0 && (
                <div className="flex flex-col gap-2">
                  <span className="text-sm leading-none font-semibold text-[#5b4a33]">Saved on this device:</span>
                  <div className="flex flex-wrap gap-2">
                    {existingAccounts.map((acc) => (
                      <button
                        key={acc.key}
                        type="button"
                        onClick={() => {
                          playClick();
                          setUsername(acc.username);
                          setError('');
                        }}
                        className="px-panel px-button font-pixel px-3 py-1.5 text-base leading-none font-semibold"
                      >
                        {acc.username}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <p className="text-center text-sm leading-snug text-[#6b5a40]">
                {tab === 'register'
                  ? 'Your progress auto-saves directly to your account.'
                  : 'Sign in with your username and password to load your save.'}
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
