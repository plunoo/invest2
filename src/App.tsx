import React, { useEffect, useState } from 'react';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from './firebase';
import { onAuthStateChanged, signInWithPopup, signOut, User as FirebaseUser } from 'firebase/auth';
import { doc, onSnapshot, setDoc, serverTimestamp, getDoc, getDocs, query, collection, where, addDoc, updateDoc } from 'firebase/firestore';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LayoutDashboard, 
  TrendingUp, 
  Wallet, 
  History, 
  ShieldCheck, 
  LogOut, 
  ChevronRight,
  Plus,
  ArrowUpRight,
  ArrowDownLeft,
  Loader2,
  AlertCircle
} from 'lucide-react';
import { cn, INVESTMENT_TIERS } from './lib/utils';
import { format } from 'date-fns';

// --- Components ---

const Button = React.forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'outline' | 'ghost', size?: 'sm' | 'md' | 'lg' }>(
  ({ className, variant = 'primary', size = 'md', ...props }, ref) => {
    const variants = {
      primary: 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm',
      secondary: 'bg-slate-800 text-white hover:bg-slate-900',
      outline: 'border border-slate-200 bg-transparent hover:bg-slate-50 text-slate-900',
      ghost: 'bg-transparent hover:bg-slate-100 text-slate-600',
    };
    const sizes = {
      sm: 'px-3 py-1.5 text-xs',
      md: 'px-4 py-2 text-sm',
      lg: 'px-6 py-3 text-base',
    };
    return (
      <button
        ref={ref}
        className={cn(
          'inline-flex items-center justify-center rounded-lg font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-slate-400 disabled:pointer-events-none disabled:opacity-50',
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      />
    );
  }
);

const Card = ({ children, className, ...props }: { children: React.ReactNode; className?: string; [key: string]: any }) => (
  <div className={cn('rounded-xl border border-slate-200 bg-white p-6 shadow-sm', className)} {...props}>
    {children}
  </div>
);

// --- Main App ---

export default function App() {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [userData, setUserData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'invest' | 'history' | 'admin'>('dashboard');

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        const userRef = doc(db, 'users', currentUser.uid);
        
        // Ensure user document exists
        const userDoc = await getDoc(userRef);
        if (!userDoc.exists()) {
          await setDoc(userRef, {
            uid: currentUser.uid,
            email: currentUser.email,
            displayName: currentUser.displayName,
            balance: 0,
            role: currentUser.email === 'kwakugimpa@gmail.com' ? 'admin' : 'user',
            createdAt: serverTimestamp(),
          });
        }

        // Listen for user data updates
        onSnapshot(userRef, (doc) => {
          setUserData(doc.data());
        }, (err) => handleFirestoreError(err, OperationType.GET, `users/${currentUser.uid}`));
      } else {
        setUserData(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error('Login failed:', error);
    }
  };

  const handleLogout = () => signOut(auth);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-slate-950 px-4">
        {/* Background Atmosphere */}
        <div className="absolute inset-0 z-0 overflow-hidden">
          <img 
            src="https://images.unsplash.com/photo-1639762681485-074b7f938ba0?auto=format&fit=crop&q=80&w=2832&ixlib=rb-4.0.3" 
            alt="Crypto Background" 
            className="h-full w-full object-cover opacity-20 blur-[2px]"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-slate-950/80 via-slate-950/40 to-slate-950/90" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(16,185,129,0.1),transparent_70%)]" />
        </div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative z-10 w-full max-w-5xl"
        >
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            {/* Hero Text Section */}
            <div className="space-y-8 text-center lg:text-left">
              <div className="inline-flex items-center rounded-full bg-emerald-500/10 px-3 py-1 text-sm font-medium text-emerald-400 ring-1 ring-inset ring-emerald-500/20">
                <ShieldCheck className="mr-2 h-4 w-4" />
                Trusted by 50,000+ Investors
              </div>
              <h1 className="text-5xl font-extrabold tracking-tight text-white sm:text-7xl">
                Your Wealth, <span className="text-emerald-500">Accelerated.</span>
              </h1>
              <p className="text-lg leading-8 text-slate-300">
                Experience the power of automated crypto compounding. Our institutional-grade algorithms work 24/7 to maximize your returns while you sleep.
              </p>
              
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                <div className="rounded-xl bg-white/5 p-4 ring-1 ring-white/10">
                  <p className="text-2xl font-bold text-white">Up to 4%</p>
                  <p className="text-xs text-slate-400 uppercase tracking-wider">Daily ROI</p>
                </div>
                <div className="rounded-xl bg-white/5 p-4 ring-1 ring-white/10">
                  <p className="text-2xl font-bold text-white">Instant</p>
                  <p className="text-xs text-slate-400 uppercase tracking-wider">Withdrawals</p>
                </div>
                <div className="hidden rounded-xl bg-white/5 p-4 ring-1 ring-white/10 sm:block">
                  <p className="text-2xl font-bold text-white">256-bit</p>
                  <p className="text-xs text-slate-400 uppercase tracking-wider">Encryption</p>
                </div>
              </div>
            </div>

            {/* Login Card Section */}
            <div className="mx-auto w-full max-w-md">
              <div className="overflow-hidden rounded-2xl bg-white/10 p-1 shadow-2xl ring-1 ring-white/20 backdrop-blur-xl">
                <div className="rounded-[14px] bg-slate-900 p-8">
                  <div className="mb-8 text-center">
                    <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.4)]">
                      <TrendingUp className="h-8 w-8 text-white" />
                    </div>
                    <h2 className="text-2xl font-bold text-white">Welcome Back</h2>
                    <p className="mt-2 text-sm text-slate-400">Sign in to manage your portfolio</p>
                  </div>

                  <div className="space-y-4">
                    <Button onClick={handleLogin} className="w-full py-7 text-lg font-bold" variant="primary">
                      <img src="https://www.google.com/favicon.ico" alt="" className="mr-3 h-5 w-5" />
                      Continue with Google
                    </Button>
                    
                    <div className="relative py-4">
                      <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-slate-800"></div>
                      </div>
                      <div className="relative flex justify-center text-xs uppercase">
                        <span className="bg-slate-900 px-2 text-slate-500">Secure Access</span>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center text-sm text-slate-400">
                        <div className="mr-3 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-500">
                          <Plus className="h-3 w-3" />
                        </div>
                        Secure institutional-grade custody
                      </div>
                      <div className="flex items-center text-sm text-slate-400">
                        <div className="mr-3 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-500">
                          <Plus className="h-3 w-3" />
                        </div>
                        Real-time profit distribution
                      </div>
                    </div>
                  </div>

                  <p className="mt-8 text-center text-[10px] uppercase tracking-[0.2em] text-slate-500">
                    Protected by CryptoInvest Security Protocol
                  </p>
                </div>
              </div>
              
              {/* Live Activity Simulation */}
              <div className="mt-6 flex items-center justify-center space-x-4 text-xs text-slate-400">
                <span className="flex items-center">
                  <span className="mr-1.5 h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500"></span>
                  Live: $12,402 withdrawal processed
                </span>
                <span className="h-1 w-1 rounded-full bg-slate-700"></span>
                <span>2,104 online</span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Floating Decorative Elements */}
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-96 w-96 rounded-full bg-emerald-500/10 blur-[100px]" />
        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-blue-500/10 blur-[100px]" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Sidebar */}
      <aside className="hidden w-64 border-r border-slate-200 bg-white lg:block">
        <div className="flex h-full flex-col">
          <div className="flex h-16 items-center border-b border-slate-100 px-6">
            <TrendingUp className="mr-2 h-6 w-6 text-emerald-600" />
            <span className="text-xl font-bold text-slate-900">CryptoInvest</span>
          </div>
          <nav className="flex-1 space-y-1 p-4">
            <NavItem icon={<LayoutDashboard />} label="Dashboard" active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} />
            <NavItem icon={<TrendingUp />} label="Invest" active={activeTab === 'invest'} onClick={() => setActiveTab('invest')} />
            <NavItem icon={<History />} label="History" active={activeTab === 'history'} onClick={() => setActiveTab('history')} />
            {userData?.role === 'admin' && (
              <NavItem icon={<ShieldCheck />} label="Admin Panel" active={activeTab === 'admin'} onClick={() => setActiveTab('admin')} />
            )}
          </nav>
          <div className="border-t border-slate-100 p-4">
            <div className="flex items-center space-x-3 rounded-lg bg-slate-50 p-3">
              <img src={user.photoURL || ''} alt="" className="h-8 w-8 rounded-full" />
              <div className="flex-1 overflow-hidden">
                <p className="truncate text-sm font-medium text-slate-900">{user.displayName}</p>
                <p className="truncate text-xs text-slate-500">{user.email}</p>
              </div>
              <button onClick={handleLogout} className="text-slate-400 hover:text-slate-600">
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Nav */}
      <div className="fixed bottom-0 left-0 right-0 z-50 border-t border-slate-200 bg-white px-6 py-3 lg:hidden">
        <div className="flex justify-between">
          <MobileNavItem icon={<LayoutDashboard />} active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} />
          <MobileNavItem icon={<TrendingUp />} active={activeTab === 'invest'} onClick={() => setActiveTab('invest')} />
          <MobileNavItem icon={<History />} active={activeTab === 'history'} onClick={() => setActiveTab('history')} />
          {userData?.role === 'admin' && (
            <MobileNavItem icon={<ShieldCheck />} active={activeTab === 'admin'} onClick={() => setActiveTab('admin')} />
          )}
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto pb-24 lg:pb-0">
        <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-6 lg:hidden">
          <div className="flex items-center">
            <TrendingUp className="mr-2 h-6 w-6 text-emerald-600" />
            <span className="text-lg font-bold text-slate-900">CryptoInvest</span>
          </div>
          <button onClick={handleLogout} className="text-slate-400">
            <LogOut className="h-5 w-5" />
          </button>
        </header>

        <div className="p-6 lg:p-10">
          <AnimatePresence mode="wait">
            {activeTab === 'dashboard' && <Dashboard userData={userData} />}
            {activeTab === 'invest' && <Invest userData={userData} />}
            {activeTab === 'history' && <HistoryTab userId={user.uid} />}
            {activeTab === 'admin' && <AdminPanel />}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

// --- Sub-components ---

function NavItem({ icon, label, active, onClick }: any) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'flex w-full items-center rounded-lg px-3 py-2 text-sm font-medium transition-colors',
        active ? 'bg-emerald-50 text-emerald-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
      )}
    >
      <span className={cn('mr-3 h-5 w-5', active ? 'text-emerald-600' : 'text-slate-400')}>
        {React.cloneElement(icon, { size: 20 })}
      </span>
      {label}
    </button>
  );
}

function MobileNavItem({ icon, active, onClick }: any) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'flex flex-col items-center justify-center rounded-lg p-2 transition-colors',
        active ? 'text-emerald-600' : 'text-slate-400'
      )}
    >
      {React.cloneElement(icon, { size: 24 })}
    </button>
  );
}

function Dashboard({ userData }: { userData: any }) {
  const [investments, setInvestments] = useState<any[]>([]);

  useEffect(() => {
    if (!userData?.uid) return;
    const q = query(collection(db, 'investments'), where('userId', '==', userData.uid), where('status', '==', 'active'));
    return onSnapshot(q, (snapshot) => {
      setInvestments(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
  }, [userData?.uid]);

  const totalInvested = investments.reduce((sum, inv) => sum + inv.amount, 0);

  return (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-8">
      <div className="flex flex-col space-y-2">
        <h2 className="text-2xl font-bold text-slate-900">Welcome back, {userData?.displayName?.split(' ')[0]}</h2>
        <p className="text-slate-500">Here's what's happening with your investments today.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="border-l-4 border-l-emerald-500">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">Available Balance</p>
            <Wallet className="h-5 w-5 text-emerald-500" />
          </div>
          <p className="mt-2 text-3xl font-bold text-slate-900">${userData?.balance?.toLocaleString() || '0.00'}</p>
        </Card>
        <Card className="border-l-4 border-l-blue-500">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">Total Invested</p>
            <TrendingUp className="h-5 w-5 text-blue-500" />
          </div>
          <p className="mt-2 text-3xl font-bold text-slate-900">${totalInvested.toLocaleString()}</p>
        </Card>
        <Card className="border-l-4 border-l-violet-500">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">Active Plans</p>
            <ChevronRight className="h-5 w-5 text-violet-500" />
          </div>
          <p className="mt-2 text-3xl font-bold text-slate-900">{investments.length}</p>
        </Card>
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-slate-900">Active Investments</h3>
        {investments.length === 0 ? (
          <Card className="flex flex-col items-center justify-center py-12 text-center">
            <div className="rounded-full bg-slate-100 p-4">
              <TrendingUp className="h-8 w-8 text-slate-400" />
            </div>
            <p className="mt-4 text-slate-600">You don't have any active investments yet.</p>
            <Button variant="outline" className="mt-4">Start Investing</Button>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {investments.map((inv) => {
              const tier = INVESTMENT_TIERS.find(t => t.id === inv.tierId);
              return (
                <Card key={inv.id} className="relative overflow-hidden">
                  <div className="flex items-center justify-between">
                    <span className={cn('rounded-full px-2 py-1 text-xs font-bold uppercase tracking-wider', 
                      tier?.color === 'emerald' ? 'bg-emerald-100 text-emerald-700' :
                      tier?.color === 'blue' ? 'bg-blue-100 text-blue-700' : 'bg-violet-100 text-violet-700'
                    )}>
                      {tier?.name}
                    </span>
                    <span className="text-xs text-slate-400">{format(inv.startDate.toDate(), 'MMM dd, yyyy')}</span>
                  </div>
                  <div className="mt-4">
                    <p className="text-2xl font-bold text-slate-900">${inv.amount.toLocaleString()}</p>
                    <p className="text-sm text-slate-500">Daily Return: {tier?.dailyReturn}%</p>
                  </div>
                  <div className="mt-4 flex items-center text-xs font-medium text-emerald-600">
                    <TrendingUp className="mr-1 h-3 w-3" />
                    Compounding Daily
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </motion.div>
  );
}

function Invest({ userData }: { userData: any }) {
  const [amount, setAmount] = useState('');
  const [selectedTier, setSelectedTier] = useState<any>(null);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');

  const handleInvest = async () => {
    if (!selectedTier || !amount) return;
    const numAmount = parseFloat(amount);
    
    if (numAmount < selectedTier.minAmount || numAmount > selectedTier.maxAmount) {
      setError(`Amount must be between $${selectedTier.minAmount} and $${selectedTier.maxAmount}`);
      return;
    }

    if (numAmount > userData.balance) {
      setError('Insufficient balance. Please deposit funds first.');
      return;
    }

    setProcessing(true);
    setError('');

    try {
      // 1. Create investment
      await addDoc(collection(db, 'investments'), {
        userId: userData.uid,
        tierId: selectedTier.id,
        amount: numAmount,
        status: 'active',
        startDate: serverTimestamp(),
        lastProfitDate: serverTimestamp(),
      });

      // 2. Update balance
      await updateDoc(doc(db, 'users', userData.uid), {
        balance: userData.balance - numAmount
      });

      // 3. Log transaction
      await addDoc(collection(db, 'transactions'), {
        userId: userData.uid,
        type: 'withdrawal', // Investing is a withdrawal from balance
        amount: numAmount,
        status: 'completed',
        date: serverTimestamp(),
      });

      setAmount('');
      setSelectedTier(null);
      alert('Investment successful!');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'investments');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="max-w-4xl space-y-8">
      <div className="flex flex-col space-y-2">
        <h2 className="text-2xl font-bold text-slate-900">Investment Plans</h2>
        <p className="text-slate-500">Choose a plan that fits your financial goals.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {INVESTMENT_TIERS.map((tier) => (
          <button
            key={tier.id}
            onClick={() => setSelectedTier(tier)}
            className={cn(
              'group relative flex flex-col rounded-2xl border-2 p-6 text-left transition-all',
              selectedTier?.id === tier.id 
                ? 'border-emerald-600 bg-emerald-50 ring-4 ring-emerald-50' 
                : 'border-slate-200 bg-white hover:border-emerald-200'
            )}
          >
            <div className={cn('mb-4 flex h-10 w-10 items-center justify-center rounded-lg', 
              tier.color === 'emerald' ? 'bg-emerald-100 text-emerald-600' :
              tier.color === 'blue' ? 'bg-blue-100 text-blue-600' : 'bg-violet-100 text-violet-600'
            )}>
              <TrendingUp className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">{tier.name}</h3>
            <p className="mt-1 text-2xl font-bold text-emerald-600">{tier.dailyReturn}% <span className="text-sm font-normal text-slate-500">/ day</span></p>
            <div className="mt-6 space-y-2 text-sm text-slate-600">
              <div className="flex justify-between">
                <span>Min:</span>
                <span className="font-semibold">${tier.minAmount}</span>
              </div>
              <div className="flex justify-between">
                <span>Max:</span>
                <span className="font-semibold">${tier.maxAmount}</span>
              </div>
            </div>
          </button>
        ))}
      </div>

      {selectedTier && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="space-y-6">
            <h3 className="text-lg font-semibold">Invest in {selectedTier.name}</h3>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">Investment Amount ($)</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">$</span>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder={`Min ${selectedTier.minAmount}`}
                  className="w-full rounded-lg border border-slate-200 py-2 pl-8 pr-4 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>
              {error && <p className="flex items-center text-xs text-red-500"><AlertCircle className="mr-1 h-3 w-3" /> {error}</p>}
            </div>
            <div className="rounded-lg bg-slate-50 p-4">
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Estimated Daily Profit:</span>
                <span className="font-bold text-emerald-600">
                  ${((parseFloat(amount) || 0) * (selectedTier.dailyReturn / 100)).toFixed(2)}
                </span>
              </div>
            </div>
            <Button 
              onClick={handleInvest} 
              disabled={processing || !amount} 
              className="w-full"
            >
              {processing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : 'Confirm Investment'}
            </Button>
          </Card>
        </motion.div>
      )}
    </motion.div>
  );
}

function HistoryTab({ userId }: { userId: string }) {
  const [transactions, setTransactions] = useState<any[]>([]);

  useEffect(() => {
    const q = query(collection(db, 'transactions'), where('userId', '==', userId));
    return onSnapshot(q, (snapshot) => {
      setTransactions(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as any)).sort((a, b) => b.date.toMillis() - a.date.toMillis()));
    });
  }, [userId]);

  return (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
      <h2 className="text-2xl font-bold text-slate-900">Transaction History</h2>
      <Card className="overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-6 py-4">Type</th>
                <th className="px-6 py-4">Amount</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {transactions.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-slate-500">No transactions found.</td>
                </tr>
              ) : (
                transactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-slate-50">
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        {tx.type === 'deposit' && <ArrowDownLeft className="mr-2 h-4 w-4 text-emerald-500" />}
                        {tx.type === 'withdrawal' && <ArrowUpRight className="mr-2 h-4 w-4 text-red-500" />}
                        {tx.type === 'profit' && <TrendingUp className="mr-2 h-4 w-4 text-blue-500" />}
                        <span className="capitalize">{tx.type}</span>
                      </div>
                    </td>
                    <td className={cn('px-6 py-4 font-semibold', tx.type === 'withdrawal' ? 'text-red-600' : 'text-emerald-600')}>
                      {tx.type === 'withdrawal' ? '-' : '+'}${tx.amount.toLocaleString()}
                    </td>
                    <td className="px-6 py-4">
                      <span className={cn('rounded-full px-2 py-0.5 text-xs font-medium', 
                        tx.status === 'completed' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                      )}>
                        {tx.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-500">
                      {format(tx.date.toDate(), 'MMM dd, HH:mm')}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </motion.div>
  );
}

function AdminPanel() {
  const [users, setUsers] = useState<any[]>([]);
  const [simulating, setSimulating] = useState(false);

  useEffect(() => {
    return onSnapshot(collection(db, 'users'), (snapshot) => {
      setUsers(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
  }, []);

  const handleSimulateDeposit = async (userId: string, balance: number) => {
    const amount = 5000;
    try {
      await updateDoc(doc(db, 'users', userId), { balance: balance + amount });
      await addDoc(collection(db, 'transactions'), {
        userId,
        type: 'deposit',
        amount,
        status: 'completed',
        date: serverTimestamp(),
      });
      alert('Simulated $5000 deposit!');
    } catch (err) {
      console.error(err);
    }
  };

  const handleSimulateProfits = async () => {
    setSimulating(true);
    try {
      // In a real app, this would be a backend call
      // For MVP, we'll do a simple client-side simulation for demo purposes
      const investmentsSnapshot = await getDocs(collection(db, 'investments'));
      const activeInvestments = investmentsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() as any })).filter(inv => inv.status === 'active');

      for (const inv of activeInvestments) {
        const tier = INVESTMENT_TIERS.find(t => t.id === inv.tierId);
        if (!tier) continue;

        const profit = inv.amount * (tier.dailyReturn / 100);
        
        // 1. Update user balance
        const userRef = doc(db, 'users', inv.userId);
        const userSnap = await getDoc(userRef);
        if (userSnap.exists()) {
          const currentBalance = userSnap.data().balance;
          await updateDoc(userRef, { balance: currentBalance + profit });
        }

        // 2. Log profit transaction
        await addDoc(collection(db, 'transactions'), {
          userId: inv.userId,
          type: 'profit',
          amount: profit,
          status: 'completed',
          date: serverTimestamp(),
        });

        // 3. Update investment last profit date
        await updateDoc(doc(db, 'investments', inv.id), {
          lastProfitDate: serverTimestamp()
        });
      }

      await fetch('/api/admin/simulate-profits', { method: 'POST' });
      alert('Profit simulation completed successfully!');
    } catch (err) {
      console.error(err);
    } finally {
      setSimulating(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Admin Control Panel</h2>
          <p className="text-slate-500">Manage users and system operations.</p>
        </div>
        <Button onClick={handleSimulateProfits} disabled={simulating} variant="secondary">
          {simulating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : 'Distribute Daily Profits'}
        </Button>
      </div>

      <Card className="overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-6 py-4">User</th>
                <th className="px-6 py-4">Email</th>
                <th className="px-6 py-4">Balance</th>
                <th className="px-6 py-4">Role</th>
                <th className="px-6 py-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50">
                  <td className="px-6 py-4 font-medium text-slate-900">{u.displayName}</td>
                  <td className="px-6 py-4 text-slate-500">{u.email}</td>
                  <td className="px-6 py-4 font-semibold text-emerald-600">${u.balance.toLocaleString()}</td>
                  <td className="px-6 py-4 capitalize">{u.role}</td>
                  <td className="px-6 py-4">
                    <Button onClick={() => handleSimulateDeposit(u.id, u.balance)} variant="outline" size="sm" className="text-xs">
                      + $5k Deposit
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </motion.div>
  );
}
