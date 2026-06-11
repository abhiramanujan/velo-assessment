import { Toaster, toast } from 'react-hot-toast';
import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import Home from './pages/Home';
import Properties from './pages/Properties';
import PropertyDetail from './pages/PropertyDetail';
import Property3D from './pages/Property3D';
import About from './pages/About';
import FAQ from './pages/FAQ';
import Privacy from './pages/Privacy';
import Blog from './pages/Blog';
import BlogPost from './pages/BlogPost';
import NotFound from './pages/NotFound';

function App() {
  const [account, setAccount] = useState(null); // To store the account details
  const [connecting, setConnecting] = useState(false); // To indicate if the wallet is connecting

  const connectWallet = async () => {
    if(!window.ethereum) {
      toast.error("No wallet has been installed. If Metamask required please install it from metamask.io");
      return;
    }

    try {
      setConnecting(true);
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      setAccount(accounts[0]);
    } catch (error) {
      if(error.code === 4001) {
        toast.error("Failed to connect wallet, as the connection seems to be rejected. Please approve the request in MetaMask.");
      } else {
        toast.error("An error occurred while connecting to the wallet. Please try again.");
      }
    } finally {
      setConnecting(false);
    }
  }

  useEffect(() => {
    if(!window.ethereum) return;

    const handleAccountsChanged = (accounts) => {
      if(accounts.length === 0) {
        setAccount(null);
      } else {
        setAccount(accounts[0]);
      }
    };

    window.ethereum.on('accountsChanged', handleAccountsChanged); // This runs whenever there is the change in the account.
    
    // The below is to cleanup on unmount to avoid any memory leak.
    return () => {
      window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
    };
  }, []);

  return (
    <Router>
      <Toaster position="top-right" />
      <div className="min-h-screen flex flex-col">
        <Navbar account={account} connecting={connecting} connectWallet={connectWallet} />
        <main className="flex-grow">
          <Routes>
            <Route path="/" element={<Home connectWallet={connectWallet} account={account} connecting={connecting} />} />
            <Route path="/properties" element={<Properties />} />
            <Route path="/properties/:id" element={<PropertyDetail />} />
            <Route path="/property-3d/:id" element={<Property3D />} />
            <Route path="/about" element={<About />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/faq" element={<FAQ />} />
            <Route path="/blog" element={<Blog />} />
            <Route path="/blog/:slug" element={<BlogPost />} />
            <Route path = '*' element={<NotFound/>} />
          </Routes>
        </main>
        <Footer />
      </div>
    </Router>
  );
}

export default App;
