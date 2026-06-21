import { useState, useEffect } from 'react'
import './App.css'
import defaultTransactions from './transactions.json'
import { GoogleLogin, googleLogout } from '@react-oauth/google'
import { jwtDecode } from 'jwt-decode'
import UserNav from './components/UserNav'
import NotificationBell from './components/NotificationBell'

const CATEGORIES = ["food", "housing", "utilities", "transport", "entertainment", "salary", "other"];

const CATEGORY_COLORS = {
  food: "bg-orange-100 text-orange-700",
  housing: "bg-blue-100 text-blue-700",
  utilities: "bg-yellow-100 text-yellow-700",
  transport: "bg-cyan-100 text-cyan-700",
  entertainment: "bg-purple-100 text-purple-700",
  salary: "bg-emerald-100 text-emerald-700",
  other: "bg-gray-100 text-gray-600",
};

const WALLET_COLORS = ["violet", "blue", "emerald", "orange", "rose", "cyan", "amber"];

const WALLET_STYLE = {
  violet: { card: "bg-violet-600 border-violet-500", badge: "bg-violet-100 text-violet-700" },
  blue:   { card: "bg-blue-600 border-blue-500",     badge: "bg-blue-100 text-blue-700" },
  emerald:{ card: "bg-emerald-600 border-emerald-500",badge: "bg-emerald-100 text-emerald-700" },
  orange: { card: "bg-orange-500 border-orange-400",  badge: "bg-orange-100 text-orange-700" },
  rose:   { card: "bg-rose-500 border-rose-400",      badge: "bg-rose-100 text-rose-700" },
  cyan:   { card: "bg-cyan-600 border-cyan-500",      badge: "bg-cyan-100 text-cyan-700" },
  amber:  { card: "bg-amber-500 border-amber-400",    badge: "bg-amber-100 text-amber-700" },
};

const DEFAULT_WALLETS = [
  { id: 1, name: "Cash",          color: "emerald" },
  { id: 2, name: "Bank Account",  color: "blue" },
  { id: 3, name: "Credit Card",   color: "violet" },
];

function WalletIcon() {
  return (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
    </svg>
  );
}

function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("gUser");
    return saved ? JSON.parse(saved) : null;
  });

  const handleLoginSuccess = (credentialResponse) => {
    const decoded = jwtDecode(credentialResponse.credential);
    setUser(decoded);
    localStorage.setItem("gUser", JSON.stringify(decoded));
  };

  const handleLogout = () => {
    googleLogout();
    setUser(null);
    localStorage.removeItem("gUser");
  };

  const [wallets, setWallets] = useState(() => {
    const saved = localStorage.getItem("wallets");
    return saved ? JSON.parse(saved) : DEFAULT_WALLETS;
  });

  useEffect(() => {
    localStorage.setItem("wallets", JSON.stringify(wallets));
  }, [wallets]);

  const [newWalletName, setNewWalletName] = useState("");
  const [showAddWallet, setShowAddWallet] = useState(false);

  const addWallet = () => {
    if (!newWalletName.trim()) return;
    const color = WALLET_COLORS[wallets.length % WALLET_COLORS.length];
    setWallets([...wallets, { id: Date.now(), name: newWalletName.trim(), color }]);
    setNewWalletName("");
    setShowAddWallet(false);
  };

  const deleteWallet = (id) => {
    if (wallets.length === 1) return;
    setWallets(wallets.filter(w => w.id !== id));
    setTransactions(prev => prev.map(t => t.walletId === id ? { ...t, walletId: wallets[0].id } : t));
  };

  const [transactions, setTransactions] = useState(() => {
    const saved = localStorage.getItem("transactions");
    return saved ? JSON.parse(saved) : defaultTransactions;
  });

  useEffect(() => {
    localStorage.setItem("transactions", JSON.stringify(transactions));
  }, [transactions]);

  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [type, setType] = useState("expense");
  const [category, setCategory] = useState("food");
  const [walletId, setWalletId] = useState(() => DEFAULT_WALLETS[0].id);
  const [filterType, setFilterType] = useState("all");
  const [filterCategory, setFilterCategory] = useState("all");
  const [filterWallet, setFilterWallet] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editDraft, setEditDraft] = useState({});

  const walletBalance = (wid) => {
    const wtx = transactions.filter(t => t.walletId === wid);
    const inc = wtx.filter(t => t.type === "income").reduce((s, t) => s + parseFloat(t.amount), 0);
    const exp = wtx.filter(t => t.type === "expense").reduce((s, t) => s + parseFloat(t.amount), 0);
    return inc - exp;
  };

  const totalIncome = transactions
    .filter(t => t.type === "income")
    .reduce((sum, t) => sum + parseFloat(t.amount), 0);

  const totalExpenses = transactions
    .filter(t => t.type === "expense")
    .reduce((sum, t) => sum + parseFloat(t.amount), 0);

  const balance = totalIncome - totalExpenses;

  const filteredTransactions = transactions
    .filter(t => filterType === "all" || t.type === filterType)
    .filter(t => filterCategory === "all" || t.category === filterCategory)
    .filter(t => filterWallet === "all" || String(t.walletId) === String(filterWallet))
    .filter(t => !dateFrom || t.date >= dateFrom)
    .filter(t => !dateTo || t.date <= dateTo);

  const handleDelete = (id) => {
    setTransactions(transactions.filter(t => t.id !== id));
  };

  const startEdit = (t) => {
    setEditingId(t.id);
    setEditDraft({ description: t.description, amount: t.amount, type: t.type, category: t.category, date: t.date, walletId: t.walletId });
  };

  const saveEdit = (id) => {
    if (!editDraft.description || !editDraft.amount) return;
    setTransactions(transactions.map(t =>
      t.id === id ? { ...t, ...editDraft, amount: parseFloat(editDraft.amount) } : t
    ));
    setEditingId(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!description || !amount) return;
    setTransactions([...transactions, {
      id: Date.now(),
      description,
      amount: parseFloat(amount),
      type,
      category,
      walletId,
      date: new Date().toISOString().split('T')[0],
    }]);
    setDescription("");
    setAmount("");
    setType("expense");
    setCategory("food");
  };

  const [currency, setCurrency] = useState(() => localStorage.getItem("currency") || "USD");

  const LOCALE_MAP = { USD:"en-US", EUR:"de-DE", GBP:"en-GB", JPY:"ja-JP", PHP:"fil-PH", AUD:"en-AU", CAD:"en-CA", INR:"en-IN" };

  const handleCurrencyChange = (code) => {
    setCurrency(code);
    localStorage.setItem("currency", code);
  };

  const fmt = (n) => n.toLocaleString(LOCALE_MAP[currency] || "en-US", { style: "currency", currency, minimumFractionDigits: 2, maximumFractionDigits: 2 });

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-10 flex flex-col items-center gap-6 w-full max-w-sm">
          <div className="w-12 h-12 rounded-xl bg-violet-600 flex items-center justify-center">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div className="text-center">
            <h1 className="text-2xl font-bold text-slate-800">Finance Tracker</h1>
            <p className="text-sm text-slate-400 mt-1">Sign in to manage your transactions</p>
          </div>
          <GoogleLogin
            onSuccess={handleLoginSuccess}
            onError={() => console.error("Login failed")}
            useOneTap
            shape="rectangular"
            theme="outline"
            size="large"
            width="280"
          />
        </div>
      </div>
    );
  }

  const inputCls = "w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 placeholder-slate-400 focus:border-violet-400 focus:ring-2 focus:ring-violet-100 outline-none transition";
  const selectCls = "rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 focus:border-violet-400 focus:ring-2 focus:ring-violet-100 outline-none transition cursor-pointer";
  const editInputCls = "w-full rounded-md border border-violet-200 px-2 py-1.5 text-xs text-slate-700 focus:border-violet-400 outline-none";

  return (
    <div className="min-h-screen bg-slate-100 font-sans">

      {/* Top nav */}
      <header className="bg-white border-b border-slate-200 px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-violet-600 flex items-center justify-center">
            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <span className="text-lg font-bold text-slate-800">Finance Tracker</span>
        </div>
        <div className="flex items-center gap-1">
          <NotificationBell />
          <UserNav
            user={user}
            currency={currency}
            onCurrencyChange={handleCurrencyChange}
            onLogout={handleLogout}
          />
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-8 space-y-6">

        {/* Summary Cards */}
        <div className="grid grid-cols-3 gap-5">
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest">Total Income</p>
              <span className="w-8 h-8 rounded-full bg-emerald-50 flex items-center justify-center">
                <svg className="w-4 h-4 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
                </svg>
              </span>
            </div>
            <p className="text-3xl font-bold text-emerald-600">{fmt(totalIncome)}</p>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest">Total Expenses</p>
              <span className="w-8 h-8 rounded-full bg-red-50 flex items-center justify-center">
                <svg className="w-4 h-4 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                </svg>
              </span>
            </div>
            <p className="text-3xl font-bold text-red-500">{fmt(totalExpenses)}</p>
          </div>

          <div className={`rounded-2xl p-6 shadow-sm border ${balance >= 0 ? "bg-violet-600 border-violet-500" : "bg-red-500 border-red-400"}`}>
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-semibold text-white/70 uppercase tracking-widest">Net Balance</p>
              <span className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3" />
                </svg>
              </span>
            </div>
            <p className="text-3xl font-bold text-white">{fmt(Math.abs(balance))}</p>
            <p className="text-xs text-white/60 mt-1">{balance >= 0 ? "surplus" : "deficit"}</p>
          </div>
        </div>

        {/* Wallets */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-slate-800">Wallets</h2>
            <button
              onClick={() => setShowAddWallet(v => !v)}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-500 hover:bg-violet-50 hover:text-violet-600 hover:border-violet-200 transition cursor-pointer"
            >
              + Add Wallet
            </button>
          </div>

          {showAddWallet && (
            <div className="flex gap-2 mb-4">
              <input
                type="text"
                placeholder="Wallet name"
                value={newWalletName}
                onChange={e => setNewWalletName(e.target.value)}
                onKeyDown={e => e.key === "Enter" && addWallet()}
                className={inputCls}
                autoFocus
              />
              <button onClick={addWallet}
                className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-700 transition cursor-pointer whitespace-nowrap">
                Save
              </button>
              <button onClick={() => setShowAddWallet(false)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-500 hover:bg-slate-50 transition cursor-pointer">
                Cancel
              </button>
            </div>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {wallets.map(w => {
              const bal = walletBalance(w.id);
              const style = WALLET_STYLE[w.color] || WALLET_STYLE.violet;
              return (
                <div key={w.id} className={`relative rounded-xl p-4 border text-white group ${style.card}`}>
                  <div className="flex items-center justify-between mb-3">
                    <span className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center">
                      <WalletIcon />
                    </span>
                    {wallets.length > 1 && (
                      <button
                        onClick={() => deleteWallet(w.id)}
                        className="opacity-0 group-hover:opacity-100 w-5 h-5 rounded-full bg-white/20 hover:bg-white/40 flex items-center justify-center transition cursor-pointer"
                      >
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    )}
                  </div>
                  <p className="text-xs font-medium text-white/70 truncate">{w.name}</p>
                  <p className="text-lg font-bold mt-0.5 tabular-nums">{fmt(Math.abs(bal))}</p>
                  <p className="text-xs text-white/50">{bal >= 0 ? "available" : "overdrawn"}</p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="space-y-5">

          {/* Add Transaction */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
            <h2 className="text-base font-semibold text-slate-800 mb-5">Add Transaction</h2>
            <form onSubmit={handleSubmit} className="flex flex-wrap gap-3 items-end">
              <div className="flex-[2] min-w-40">
                <input
                  type="text"
                  placeholder="Description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className={inputCls}
                />
              </div>
              <div className="flex-1 min-w-32">
                <input
                  type="number"
                  placeholder="Amount"
                  min="0"
                  step="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className={inputCls}
                />
              </div>
              <select value={walletId} onChange={e => setWalletId(Number(e.target.value))} className={`${selectCls} flex-1 min-w-32`}>
                {wallets.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
              </select>
              <select value={type} onChange={(e) => setType(e.target.value)} className={`${selectCls} flex-1 min-w-28`}>
                <option value="income">Income</option>
                <option value="expense">Expense</option>
              </select>
              <select value={category} onChange={(e) => setCategory(e.target.value)} className={`${selectCls} flex-1 min-w-32`}>
                {CATEGORIES.map(cat => (
                  <option key={cat} value={cat}>{cat.charAt(0).toUpperCase() + cat.slice(1)}</option>
                ))}
              </select>
              <button
                type="submit"
                className="rounded-lg bg-violet-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-violet-700 active:scale-95 transition cursor-pointer whitespace-nowrap"
              >
                + Add
              </button>
            </form>
          </div>

          {/* Transactions Table */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-slate-800">
                  Transactions
                  <span className="ml-2 text-xs font-medium text-slate-400 bg-slate-100 rounded-full px-2 py-0.5">
                    {filteredTransactions.length}
                  </span>
                </h2>
                <div className="flex gap-2 flex-wrap justify-end">
                  <select value={filterWallet} onChange={e => setFilterWallet(e.target.value)} className={selectCls}>
                    <option value="all">All Wallets</option>
                    {wallets.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
                  </select>
                  <select value={filterType} onChange={(e) => setFilterType(e.target.value)} className={selectCls}>
                    <option value="all">All Types</option>
                    <option value="income">Income</option>
                    <option value="expense">Expense</option>
                  </select>
                  <select value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)} className={selectCls}>
                    <option value="all">All Categories</option>
                    {CATEGORIES.map(cat => (
                      <option key={cat} value={cat}>{cat.charAt(0).toUpperCase() + cat.slice(1)}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400 font-medium whitespace-nowrap">Date range</span>
                <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} className={`${selectCls} text-xs`} />
                <span className="text-xs text-slate-300">—</span>
                <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} className={`${selectCls} text-xs`} />
                {(dateFrom || dateTo) && (
                  <button onClick={() => { setDateFrom(""); setDateTo(""); }}
                    className="text-xs text-slate-400 hover:text-red-500 transition cursor-pointer ml-1">
                    Clear
                  </button>
                )}
              </div>
            </div>

            <div className="overflow-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Date</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Description</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Category</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Wallet</th>
                    <th className="px-6 py-3 text-right text-xs font-semibold text-slate-400 uppercase tracking-wider">Amount</th>
                    <th className="px-6 py-3"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {filteredTransactions.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="px-6 py-16 text-center">
                        <div className="flex flex-col items-center gap-2 text-slate-400">
                          <svg className="w-8 h-8 opacity-40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                          </svg>
                          <p className="text-sm font-medium">No records found</p>
                          <p className="text-xs">Try adjusting your filters</p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filteredTransactions.map(t => {
                      const tw = wallets.find(w => String(w.id) === String(t.walletId));
                      const wStyle = tw ? (WALLET_STYLE[tw.color] || WALLET_STYLE.violet) : null;
                      return editingId === t.id ? (
                        <tr key={t.id} className="bg-violet-50">
                          <td className="px-3 py-2">
                            <input type="date" value={editDraft.date}
                              onChange={e => setEditDraft({ ...editDraft, date: e.target.value })}
                              className={editInputCls} />
                          </td>
                          <td className="px-3 py-2">
                            <input type="text" value={editDraft.description}
                              onChange={e => setEditDraft({ ...editDraft, description: e.target.value })}
                              className={editInputCls} />
                          </td>
                          <td className="px-3 py-2">
                            <select value={editDraft.category}
                              onChange={e => setEditDraft({ ...editDraft, category: e.target.value })}
                              className={`${editInputCls} cursor-pointer`}>
                              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                            </select>
                          </td>
                          <td className="px-3 py-2">
                            <select value={editDraft.walletId}
                              onChange={e => setEditDraft({ ...editDraft, walletId: Number(e.target.value) })}
                              className={`${editInputCls} cursor-pointer`}>
                              {wallets.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
                            </select>
                          </td>
                          <td className="px-3 py-2">
                            <div className="flex gap-1.5 justify-end">
                              <select value={editDraft.type}
                                onChange={e => setEditDraft({ ...editDraft, type: e.target.value })}
                                className={`${editInputCls} cursor-pointer`}>
                                <option value="income">Income</option>
                                <option value="expense">Expense</option>
                              </select>
                              <input type="number" value={editDraft.amount} min="0" step="0.01"
                                onChange={e => setEditDraft({ ...editDraft, amount: e.target.value })}
                                className={`${editInputCls} w-24`} />
                            </div>
                          </td>
                          <td className="px-3 py-2 text-right whitespace-nowrap">
                            <button onClick={() => saveEdit(t.id)}
                              className="rounded-md px-2.5 py-1 text-xs font-semibold bg-violet-600 text-white hover:bg-violet-700 transition cursor-pointer mr-1">
                              Save
                            </button>
                            <button onClick={() => setEditingId(null)}
                              className="rounded-md px-2.5 py-1 text-xs font-medium text-slate-500 hover:bg-slate-100 transition cursor-pointer">
                              Cancel
                            </button>
                          </td>
                        </tr>
                      ) : (
                        <tr key={t.id} className="hover:bg-slate-50 transition group">
                          <td className="px-6 py-3.5 text-xs text-slate-400 whitespace-nowrap">{t.date}</td>
                          <td className="px-6 py-3.5 font-medium text-slate-700">{t.description}</td>
                          <td className="px-6 py-3.5">
                            <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${CATEGORY_COLORS[t.category] || CATEGORY_COLORS.other}`}>
                              {t.category}
                            </span>
                          </td>
                          <td className="px-6 py-3.5">
                            {tw ? (
                              <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${wStyle.badge}`}>
                                <WalletIcon />
                                {tw.name}
                              </span>
                            ) : (
                              <span className="text-xs text-slate-300">—</span>
                            )}
                          </td>
                          <td className={`px-6 py-3.5 text-right font-semibold tabular-nums ${t.type === "income" ? "text-emerald-600" : "text-red-500"}`}>
                            {t.type === "income" ? "+" : "-"}{fmt(parseFloat(t.amount))}
                          </td>
                          <td className="px-6 py-3.5 text-right">
                            <div className="flex gap-1 justify-end opacity-0 group-hover:opacity-100 transition">
                              <button onClick={() => startEdit(t)}
                                className="rounded-md px-2.5 py-1 text-xs font-medium bg-violet-100 text-violet-600 hover:bg-violet-200 transition cursor-pointer">
                                Edit
                              </button>
                              <button onClick={() => handleDelete(t.id)}
                                className="rounded-md px-2.5 py-1 text-xs font-medium bg-red-100 text-red-500 hover:bg-red-200 transition cursor-pointer">
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}

export default App