import { useState, useRef, useEffect } from "react";

function App() {
const API_BASE_URL = import.meta.env.VITE_API_URL;
const [problem, setProblem] = useState("");
const [selectedService, setSelectedService] = useState("All");
const [matched, setMatched] = useState(false);
const [booking, setBooking] = useState(null);
const bookingInProgress = useRef(false);
const [bookingError, setBookingError] = useState("");

const [selectedSlots, setSelectedSlots] = useState({});
const [showAllProviders, setShowAllProviders] = useState(false);
const [authType, setAuthType] = useState("");
const [user, setUser] = useState(null);
const [authName, setAuthName] = useState("");
const [authEmail, setAuthEmail] = useState("");
const [authPassword, setAuthPassword] = useState("");
const [authPhone, setAuthPhone] = useState("");
const [authMessage, setAuthMessage] = useState("");
const [authLoading, setAuthLoading] = useState(false);

const [providers, setProviders] = useState([]);
const [loadingProviders, setLoadingProviders] = useState(true);

const resultRef = useRef(null);
const providersRef = useRef(null);

// 8 HOME SERVICES
const services = [
{ name: "Electrician", icon: "⚡", desc: "Electrical repairs & installation" },
{ name: "Plumber", icon: "🚰", desc: "Pipe leakage & water problems" },
{ name: "AC Repair", icon: "❄️", desc: "AC service & maintenance" },
{ name: "Cleaning", icon: "🧹", desc: "Professional home cleaning" },
{ name: "Painting", icon: "🎨", desc: "Interior & exterior painting" },
{ name: "Carpenter", icon: "🪚", desc: "Furniture repair & installation" },
{ name: "Pest Control", icon: "🐜", desc: "Pest removal & prevention" },
{ name: "Appliance Repair", icon: "🔧", desc: "Fridge & washing machine repair" }
];


useEffect(() => {
  const loadProviders = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/providers`);
      const data = await response.json();
      console.log("PROVIDER RESPONSE:", response.status);
      console.log("PROVIDER DATA:", data);

      if (!response.ok) {
        throw new Error(data.message || "Failed to load providers");
      }

      const providerList = Array.isArray(data)
        ? data
        : data.providers || [];

      const formattedProviders = providerList.map((p) => ({
        ...p,
        id: p._id,
        name: p.name || p.user?.name || "Service Provider",
        service: p.serviceName,
        rating: String(p.rating ?? 0),
        price: `₹${p.price ?? 0}`,
        time: "30 min",
      }));

      setProviders(formattedProviders);
    } catch (error) {
      console.error("Provider loading error:", error);
      alert("Failed to load providers. please check backend.");
    } finally {
      setLoadingProviders(false);
    }
  };

  loadProviders();
}, []);






const slots = ["09:00 AM", "11:00 AM", "01:00 PM", "03:00 PM", "05:00 PM"];

// FILTER PROVIDERS
const filteredProviders = showAllProviders
? providers
: providers.filter((p) => p.service === selectedService);

// AUTO SCROLL
useEffect(() => {
if (matched && resultRef.current) {
const timer = setTimeout(() => {
resultRef.current.scrollIntoView({
behavior: "smooth",
block: "center"
});
}, 300);

return () => clearTimeout(timer);  
}

}, [matched, selectedService]);

// SERVICE MATCHING
function findService() {
if (!problem.trim()) {
alert("Please describe your home problem!");
return;
}

const text = problem.toLowerCase();  
let found = "Electrician";  

if (/washing machine|fridge|refrigerator|microwave|appliance/.test(text)) {  
  found = "Appliance Repair";  
} else if (/pest|termite|cockroach|mosquito|rat|insect/.test(text)) {  
  found = "Pest Control";  
} else if (/ac |air conditioner|cooling|refrigerant|air condition|ac not working/.test(text)) {  
  found = "AC Repair";  
} else if (/water|pipe|tap|leak|drain|faucet|toilet/.test(text)) {  
  found = "Plumber";  
} else if (/clean|dust|dirty|mopping|deep clean/.test(text)) {  
  found = "Cleaning";  
} else if (/paint|wall colour|wall color/.test(text)) {  
  found = "Painting";  
} else if (/wood|furniture|door|cupboard|table|chair/.test(text)) {  
  found = "Carpenter";  
} else if (/electric|light|fan|switch|wire|power|socket/.test(text)) {  
  found = "Electrician";  
}  

setSelectedService(found);  
setShowAllProviders(false);  
setSelectedSlots({});  
setMatched(true);

}

// FIND PROVIDERS
function findProviders() {
setSelectedSlots({});

providersRef.current?.scrollIntoView({  
  behavior: "smooth",  
  block: "start"  
});

}

// LOGIN & REGISTER FUNCTION
async function handleAuth() {
  setAuthMessage("");

  if (authType === "register") {

  if (!authName.trim() || !authPhone.trim() ||
      !authEmail.trim() || !authPassword.trim()) {
    setAuthMessage("Please fill all fields!");
    return;
  }

  // Phone Number Validation
  if (!/^[6-9]\d{9}$/.test(authPhone)) {
    setAuthMessage("Enter a valid 10-digit phone number!");
    return;
  }

  // Email Validation
  const emailPattern =
    /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

  if (!emailPattern.test(authEmail.trim())) {
    setAuthMessage("Please enter a valid email ID!");
    return;
  }
}


  if (!authEmail.trim() || !authPassword.trim()) {
    setAuthMessage("Please enter email and password!");
    return;
  }

  setAuthLoading(true);

  try {
    const url = authType === "register"
      ? `${API_BASE_URL}/api/auth/register`
      : `${API_BASE_URL}/api/auth/login`;

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        name: authName,
        phone: authPhone,
        email: authEmail,
        password: authPassword
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Authentication failed");
    }

    setUser(data.user);
    setAuthMessage("Success!");

    setAuthName("");
    setAuthPhone("");
    setAuthEmail("");
    setAuthPassword("");

    setTimeout(() => setAuthType(""), 1000);

  } catch (error) {
    setAuthMessage(error.message);
  } finally {
    setAuthLoading(false);
  }
}





async function confirmBooking(provider, event) {
  const slot = selectedSlots[provider.id];

  if (!slot) {
    alert("Please select an available time slot!");
    return;
  }

  if (!user || !user.id) {
    alert("Please login before booking!");
    return;
  }

  if (!provider._id) {
    alert("Provider database ID is missing!");
    return;
  }
  if (bookingInProgress.current) {
  return;
}

bookingInProgress.current = true;

  const bookingButton = event.currentTarget;
  const originalText = bookingButton.textContent;

  // Prevent repeated booking requests
  bookingButton.disabled = true;
  bookingButton.textContent = "Booking...";

  setBookingError("");

  try {
    console.log("SELECTED PROVIDER:", provider._id);
    console.log("SELECTED SLOT:", slot);
    console.log("SENDING BOOKING REQUEST...");

    const response = await fetch(
      `${API_BASE_URL}/api/bookings`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          customer: user.id,
          provider: provider._id,
          providerName: provider.name,
          service: provider.service,
          bookingDate: new Date().toISOString().split("T")[0],
          timeSlot: slot,
        }),
      }
    );

    const data = await response.json();

console.log("BOOKING RESPONSE DATA:", data);

if (!response.ok) {
  throw new Error(data.message || "Booking failed");
}

const savedBooking = data.booking || data.data?.booking || data;

setBooking({
  bookingId: savedBooking._id || savedBooking.id || null,
  customerId: user.id,
  providerDbId: provider._id,
  providerId: provider.id,
  provider: provider.name,
  service: provider.service,
  slot: slot,
  price: provider.price,
});


  } catch (error) {
    setBookingError(error.message);
} finally {
  bookingInProgress.current = false;
  bookingButton.disabled = false;
  bookingButton.textContent = originalText;
}
}





return (
<div className="app">

<style>{`  
    * {  
      box-sizing: border-box;  
      margin: 0;  
      padding: 0;  
    }  

    html {  
      scroll-behavior: smooth;  
      scroll-padding-top: 85px;  
    }  

    body {  
      font-family: Arial, sans-serif;  
      background: #f8fafc;  
      color: #172554;  
    }  

    button {  
      font-family: inherit;  
    }  

    .app {  
      min-height: 100vh;  
      overflow: hidden;  
      padding-top: 75px;  
    }  

    .navbar {  
      display: flex;  
      justify-content: space-between;  
      align-items: center;  
      padding: 18px 7%;  
      background: #ffffff;  
      position: fixed;  
      top: 0;  
      left: 0;  
      width: 100%;  
      z-index: 1000;  
      box-shadow: 0 3px 15px #0000000a;  
    }  

    .logo {  
      font-size: 27px;  
      font-weight: 900;  
      color: #2563eb;  
      letter-spacing: -1px;  
    }  

    .logo span {  
      color: #172554;  
    }  

    .navlinks {  
      display: flex;  
      align-items: center;  
      gap: 30px;  
    }  

    .navlinks a {  
      text-decoration: none;  
      color: #475569;  
      font-size: 14px;  
      font-weight: 600;  
      transition: .2s;  
    }  

    .navlinks a:hover {  
      color: #2563eb;  
    }  

    .primary {  
      background: #2563eb;  
      color: white;  
      border: none;  
      padding: 13px 22px;  
      border-radius: 9px;  
      font-weight: 700;  
      cursor: pointer;  
      transition: .25s;  
    }  

    .primary:hover {  
      background: #1d4ed8;  
      transform: translateY(-2px);  
    }  

    .hero {  
      padding: 75px 7%;  
      display: grid;  
      grid-template-columns: 1.1fr 1fr;  
      gap: 55px;  
      align-items: center;  
      background: linear-gradient(120deg, #eff6ff, #ffffff);  
    }  

    .tag {  
      color: #2563eb;  
      font-size: 12px;  
      font-weight: 800;  
      letter-spacing: 1.5px;  
    }  

    .hero h1 {  
      font-size: clamp(38px, 5vw, 58px);  
      line-height: 1.13;  
      margin: 20px 0;  
      letter-spacing: -2px;  
      color: #172554;  
    }  

    .hero h1 span {  
      color: #2563eb;  
    }  

    .hero-text {  
      color: #64748b;  
      line-height: 1.8;  
      font-size: 15px;  
      max-width: 510px;  
    }  

    .searchbox {  
      display: flex;  
      background: white;  
      padding: 8px;  
      border-radius: 13px;  
      margin-top: 28px;  
      gap: 8px;  
      box-shadow: 0 8px 30px #1e40af12;  
      border: 1px solid #e2e8f0;  
    }  

    .searchbox input {  
      flex: 1;  
      min-width: 0;  
      padding: 14px;  
      border: none;  
      outline: none;  
      font-size: 14px;  
    }  

    .searchbox button {  
      white-space: nowrap;  
    }  

    .hero-note {  
      color: #64748b;  
      font-size: 12px;  
      margin-top: 17px;  
    }  

    .hero-card {  
      background: white;  
      padding: 13px;  
      border-radius: 25px;  
      box-shadow: 0 20px 50px #1e40af20;  
      overflow: hidden;  
    }  

    .hero-image {  
      width: 100%;  
      height: 310px;  
      object-fit: cover;  
      object-position: center;  
      display: block;  
      border-radius: 17px;  
    }  

    .hero-card-content {  
      padding: 22px 15px 17px;  
      text-align: center;  
    }  

    .hero-card-content h2 {  
      font-size: 23px;  
      color: #172554;  
      margin-bottom: 10px;  
    }  

    .hero-card-content p {  
      color: #64748b;  
      font-size: 13px;  
      line-height: 1.7;  
    }  

    .trust-row {  
      display: flex;  
      justify-content: center;  
      gap: 20px;  
      margin-top: 17px;  
      flex-wrap: wrap;  
    }  

    .trust-item {  
      font-size: 12px;  
      font-weight: 700;  
      color: #2563eb;  
    }  

    .section {  
      padding: 75px 7%;  
    }  

    .heading {  
      text-align: center;  
      margin-bottom: 40px;  
    }  

    .heading h2 {  
      font-size: 32px;  
      margin: 12px 0;  
      color: #172554;  
    }  

    .heading p {  
      color: #64748b;  
      font-size: 14px;  
      line-height: 1.7;  
    }  

    .service-grid {  
      display: grid;  
      grid-template-columns: repeat(4, 1fr);  
      gap: 20px;  
    }  

    .service {  
      background: white;  
      border: 1px solid #e5eaf2;  
      padding: 27px 22px;  
      border-radius: 16px;  
      cursor: pointer;  
      transition: .25s;  
    }  

    .service:hover {  
      transform: translateY(-6px);  
      border-color: #2563eb;  
      box-shadow: 0 12px 30px #2563eb15;  
    }  

    .service-icon {  
      width: 58px;  
      height: 58px;  
      display: grid;  
      place-items: center;  
      background: #eff6ff;  
      border-radius: 14px;  
      font-size: 29px;  
      margin-bottom: 18px;  
    }  

    .service h3 {  
      font-size: 17px;  
      margin-bottom: 9px;  
    }  

    .service p {  
      color: #64748b;  
      font-size: 12px;  
      line-height: 1.6;  
      min-height: 38px;  
    }  

    .service-link {  
      display: inline-block;  
      color: #2563eb;  
      font-size: 13px;  
      font-weight: 700;  
      margin-top: 17px;  
    }  

    .result-section {  
      padding: 35px 7% 55px;  
      background: #f8fafc;  
      scroll-margin-top: 100px;  
    }  

    .result {  
      max-width: 850px;  
      margin: auto;  
      padding: 35px;  
      background: white;  
      border: 2px solid #2563eb;  
      border-radius: 20px;  
      box-shadow: 0 12px 35px #2563eb14;  
      text-align: center;  
      animation: appear .5s ease;  
    }  

    @keyframes appear {  
      from {  
        opacity: 0;  
        transform: translateY(15px);  
      }  
      to {  
        opacity: 1;  
        transform: translateY(0);  
      }  
    }  

    .result-label {  
      color: #16a34a;  
      font-size: 12px;  
      font-weight: 800;  
      letter-spacing: 1px;  
    }  

    .result h2 {  
      font-size: 32px;  
      color: #2563eb;  
      margin: 17px 0;  
    }  

    .result p {  
      color: #64748b;  
      font-size: 14px;  
      line-height: 1.7;  
    }  

    .find-provider-btn {  
      margin-top: 22px;  
      padding: 15px 26px;  
      background: #2563eb;  
      color: white;  
      border: none;  
      border-radius: 10px;  
      font-size: 14px;  
      font-weight: 700;  
      cursor: pointer;  
    }  

    .find-provider-btn:hover {  
      background: #1d4ed8;  
    }  

    .provider-section {  
      background: #f0f5ff;  
      scroll-margin-top: 85px;  
    }  

    .provider-grid {  
      display: grid;  
      grid-template-columns: repeat(3, 1fr);  
      gap: 22px;  
    }  

    .provider {  
      background: white;  
      border: 1px solid #e5eaf2;  
      padding: 25px;  
      border-radius: 17px;  
      transition: .25s;  
    }  

    .provider:hover {  
      transform: translateY(-5px);  
      box-shadow: 0 12px 30px #1e40af12;  
    }  

    .provider-top {  
      display: flex;  
      align-items: center;  
      gap: 14px;  
    }  

    .avatar {  
      width: 55px;  
      height: 55px;  
      background: #eff6ff;  
      border-radius: 50%;  
      display: grid;  
      place-items: center;  
      font-size: 27px;  
      flex-shrink: 0;  
    }  

    .provider h3 {  
      font-size: 16px;  
      margin-bottom: 6px;  
    }  

    .verified {  
      color: #16a34a;  
      font-size: 11px;  
      font-weight: 700;  
    }  

    .muted {  
      color: #64748b;  
      font-size: 12px;  
    }  

    .provider-info {  
      display: flex;  
      justify-content: space-between;  
      margin-top: 20px;  
      padding: 13px 0;  
      border-top: 1px solid #edf0f5;  
      border-bottom: 1px solid #edf0f5;  
    }  

    .price {  
      font-size: 23px;  
      font-weight: 800;  
      color: #2563eb;  
      margin: 17px 0;  
    }  

    .slot-heading {  
      font-size: 13px;  
      font-weight: 700;  
    }  

    .slot-list {  
      display: flex;  
      flex-wrap: wrap;  
      gap: 7px;  
      margin-top: 12px;  
    }  

    .slot {  
      padding: 9px;  
      background: white;  
      border: 1px solid #dce4f0;  
      border-radius: 7px;  
      font-size: 11px;  
      cursor: pointer;  
    }  

    .slot:hover {  
      border-color: #2563eb;  
    }  

    .slot.active {  
      background: #2563eb;  
      color: white;  
      border-color: #2563eb;  
    }  

    .book {  
      width: 100%;  
      margin-top: 19px;  
    }  

    .show-all {  
      margin-top: 20px;  
    }  

    .how {  
      display: grid;  
      grid-template-columns: repeat(3, 1fr);  
      gap: 22px;  
    }  

    .step {  
      background: white;  
      padding: 35px 25px;  
      border: 1px solid #e5eaf2;  
      border-radius: 16px;  
      text-align: center;  
    }  

    .step-icon {  
      font-size: 38px;  
      margin-bottom: 15px;  
    }  

    .step h3 {  
      margin-bottom: 12px;  
    }  

    .step p {  
      color: #64748b;  
      font-size: 13px;  
      line-height: 1.7;  
    }  

    .footer {  
      background: #14213d;  
      color: white;  
      padding: 45px 7%;  
      text-align: center;  
    }  

    .footer h2 {  
      color: white;  
      font-size: 27px;  
    }  

    .footer p {  
      color: #b9c5d8;  
      font-size: 13px;  
      margin-top: 12px;  
    }  

    .modal {  
      position: fixed;  
      inset: 0;  
      background: #0009;  
      display: grid;  
      place-items: center;  
      z-index: 2000;  
      padding: 20px;  
    }  

    .modal-card {  
      background: white;  
      padding: 35px;  
      border-radius: 20px;  
      max-width: 400px;  
      width: 100%;  
      max-height: 85vh;
      overflow-y: auto;
      text-align: center;  
      animation: appear .3s ease;  
    }  

    .modal-card h2 {  
      margin: 15px 0;  
      color: #172554;  
    }  

    .modal-card p {  
      color: #64748b;  
      margin: 12px 0;  
      font-size: 14px;  
    }  

    .success-icon {  
      font-size: 55px;  
    }  

    .modal-card button {  
      margin-top: 18px;  
      width: 100%;  
    }  

    @media(max-width: 900px) {  
      .hero {  
        gap: 30px;  
      }  

      .service-grid {  
        grid-template-columns: repeat(2, 1fr);  
      }  

      .provider-grid {  
        grid-template-columns: repeat(2, 1fr);  
      }  

      .navlinks {  
        gap: 15px;  
      }  
    }  

    @media(max-width: 650px) {  
      .navbar {  
        padding: 16px 5%;  
      }  

      .logo {  
        font-size: 23px;  
      }  

      .navlinks {  
        gap: 8px;  
      }  

      .navlinks a {  
        display: none;  
      }  

      .navbtn {  
        padding: 10px 13px;  
        font-size: 12px;  
      }  

      .hero {  
        grid-template-columns: 1fr;  
        padding: 48px 5%;  
        gap: 35px;  
      }  

      .hero h1 {  
        font-size: 39px;  
      }  

      .hero-image {  
        height: 240px;  
      }  

      .hero-card-content h2 {  
        font-size: 21px;  
      }  

      .section {  
        padding: 55px 5%;  
      }  

      .heading h2 {  
        font-size: 26px;  
      }  

      .service-grid,  
      .provider-grid {  
        grid-template-columns: repeat(2, 1fr);  
        gap: 12px;  
      }  

      .service {  
        padding: 19px 14px;  
      }  

      .service h3 {  
        font-size: 14px;  
      }  

      .provider {  
        padding: 16px 12px;  
      }  

      .provider h3 {  
        font-size: 13px;  
      }  

      .avatar {  
        width: 42px;  
        height: 42px;  
        font-size: 22px;  
      }  

      .slot {  
        padding: 7px;  
        font-size: 10px;  
      }  

      .how {  
        grid-template-columns: 1fr;  
      }  

      .result-section {  
        padding: 30px 5%;  
      }  

      .result {  
        padding: 25px 15px;  
      }  

      .result h2 {  
        font-size: 26px;  
      }  

      .searchbox {  
        flex-direction: column;  
      }  

      .searchbox button {  
        padding: 14px;  
      }  
    }  

    @media(max-width: 360px) {  
      .service-grid,  
      .provider-grid {  
        grid-template-columns: 1fr;  
      }  
    } 
      /* LOGIN & REGISTER FORM */

.modal-card input {
  width: 100%;
  padding: 13px;
  margin-top: 12px;
  border: 1px solid #dbe3ef;
  border-radius: 8px;
  outline: none;
  font-size: 14px;
}

.modal-card input:focus {
  border-color: #2563eb;
}

.modal-card button {
  margin-top: 15px;
  width: 100%;
}
 `}</style>  

{/* NAVBAR */}
<nav className="navbar">
  <div className="logo">
    Service<span>Nest.</span>
  </div>

  <div className="navlinks">
    <a href="#home">Home</a>
    <a href="#services">Services</a>
    <a href="#providers">Providers</a>
    <a href="#how">How it works</a>

    <button
      className="navbtn"
      onClick={() => {
        setAuthType("login");
        setAuthMessage("");
      }}
    >
      Login
    </button>

    <button
      className="navbtn"
      onClick={() => {
        setAuthType("register");
        setAuthMessage("");
      }}
    >
      Register
    </button>

    <button
      className="primary navbtn"
      onClick={() =>
        document.getElementById("services").scrollIntoView({
          behavior: "smooth"
        })
      }
    >
      Get Started
    </button>
  </div>
</nav>






  {/* HERO SECTION */}  
  <section className="hero" id="home">  
    <div>  
      <div className="tag">  
        YOUR TRUSTED HOME SERVICE PARTNER  
      </div>  

      <h1>  
        Your Home,<br />  
        Our Care.<br />  
        <span>Made Easy.</span>  
      </h1>  

      <p className="hero-text">  
        Find trusted professionals for all your home needs.  
        Describe your problem and let ServiceNest help you  
        discover the right service provider.  
      </p>  

      <div className="searchbox">  
        <input  
          value={problem}  
          onChange={(e) => setProblem(e.target.value)}  
          placeholder="Example: My water pipeline is leaking..."  
          onKeyDown={(e) => {  
            if (e.key === "Enter") findService();  
          }}  
        />  

        <button className="primary" onClick={findService}>  
          ✨ Find Service  
        </button>  
      </div>  

      <p className="hero-note">  
        ✨ Smart service recommendations for your home  
      </p>  
    </div>  

    <div className="hero-card">  
      <img  
        className="hero-image"  
        src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1000&q=85"  
        alt="Beautiful modern home interior"  
      />  

      <div className="hero-card-content">  
        <h2>Everything Your Home Needs</h2>  

        <p>  
          One platform. Multiple services.  
          Trusted professionals for every home.  
        </p>  

        <div className="trust-row">  
          <span className="trust-item">✓ Easy Booking</span>  
          <span className="trust-item">✓ Trusted Experts</span>  
          <span className="trust-item">✓ Quick Service</span>  
        </div>  
      </div>  
    </div>  
  </section>  

  {/* SERVICES */}  
  <section className="section" id="services">  
    <div className="heading">  
      <div className="tag">OUR SERVICES</div>  
      <h2>Explore Our Services</h2>  
      <p>  
        Professional solutions for all your everyday home needs.  
      </p>  
    </div>  

    <div className="service-grid">  
      {services.map((service) => (  
        <div  
          className="service"  
          key={service.name}  
          onClick={() => {  
            setSelectedService(service.name);  
            setShowAllProviders(false);  
            setMatched(true);  
            setSelectedSlots({});  
          }}  
        >  
          <div className="service-icon">  
            {service.icon}  
          </div>  

          <h3>{service.name}</h3>  
          <p>{service.desc}</p>  

          <span className="service-link">  
            Explore Service →  
          </span>  
        </div>  
      ))}  
    </div>  
  </section>  

  {/* AI RECOMMENDATION */}  
  {matched && (  
    <section className="result-section" ref={resultRef}>  
      <div className="result">  
        <div className="result-label">  
          ✨ SMART SERVICE RECOMMENDATION  
        </div>  

        <h2>  
          {services.find(  
            (s) => s.name === selectedService  
          )?.icon}{" "}  
          {selectedService}  
        </h2>  

        <p>  
          Based on your problem, we found the right  
          home service for you.  
        </p>  

        <button  
          className="find-provider-btn"  
          onClick={findProviders}  
        >  
          Find {selectedService} Providers →  
        </button>  
      </div>  
    </section>  
  )}  

  {/* PROVIDERS */}  
  <section  
    className="section provider-section"  
    id="providers"  
    ref={providersRef}  
  >  
    <div className="heading">  
      <div className="tag">  
        VERIFIED PROFESSIONALS  
      </div>  

      <h2>  
        Find Your{" "}  
        {showAllProviders  
          ? "Service Provider"  
          : selectedService + " Provider"}  
      </h2>  

      <p>  
        Choose a service professional and select an available time.  
      </p>  

      <button  
        className="primary show-all"  
        onClick={() => {  
          setShowAllProviders(true);  
          setSelectedService("All");  
          setSelectedSlots({});  
        }}  
      >  
        Show All Providers  
      </button>  
    </div>  

    <h3 style={{  
      textAlign: "center",  
      marginBottom: 28  
    }}>  
      {showAllProviders  
        ? "All Service Providers"  
        : selectedService + " Providers"}  
    </h3>  

    <div className="provider-grid">  
      {filteredProviders.length > 0 ? (  
        filteredProviders.map((provider) => (  
          <div className="provider" key={provider.id}>  
            <div className="provider-top">  
              <div className="avatar">  
                👨‍🔧  
              </div>  

              <div>  
                <h3>{provider.name}</h3>  

                <div className="verified">  
                  ✓ Verified Professional  
                </div>  

                <div className="muted">  
                  {provider.service}  
                </div>  
              </div>  
            </div>  

            <div className="provider-info">  
              <span>  
                ⭐ {provider.rating}  
              </span>  

              <span className="muted">  
                🕒 {provider.time}  
              </span>  
            </div>  

            <div className="price">  
              {provider.price}  
            </div>  

            <div className="slot-heading">  
              Select an available time  
            </div>  

            <div className="slot-list">  
              {slots.map((slot) => (  
                <button  
                  key={slot}  
                  className={  
                    "slot " +  
                    (selectedSlots[provider.id] === slot  
                      ? "active"  
                      : "")  
                  }  
                  onClick={() =>  
                    setSelectedSlots((prev) => ({  
                      ...prev,  
                      [provider.id]: slot  
                    }))  
                  }  
                >  
                  {slot}  
                </button>  
              ))}  
            </div>  

            <button  
              className="primary book"  
              onClick={(event) => confirmBooking(provider, event)} 
            >  
              Book Now →  
            </button>  
          </div>  
        ))  
      ) : (  
        <p style={{ textAlign: "center" }}>  
          Select a service to view providers.  
        </p>  
      )}  
    </div>  
  </section>  

  {/* HOW IT WORKS */}  
  <section className="section" id="how">  
    <div className="heading">  
      <div className="tag">  
        SIMPLE PROCESS  
      </div>  

      <h2>How ServiceNest Works</h2>  

      <p>  
        Get your home service booked in three simple steps.  
      </p>  
    </div>  

    <div className="how">  
      <div className="step">  
        <div className="step-icon">📝</div>  
        <h3>01. Describe</h3>  

        <p>  
          Tell us about your home service problem  
          in simple words.  
        </p>  
      </div>  

      <div className="step">  
        <div className="step-icon">🤖</div>  
        <h3>02. Get Matched</h3>  

        <p>  
          Find the right service and choose  
          your preferred professional.  
        </p>  
      </div>  

      <div className="step">  
        <div className="step-icon">📅</div>  
        <h3>03. Book</h3>  

        <p>  
          Select an available time slot  
          and confirm your booking.  
        </p>  
      </div>  
    </div>  
  </section>  

  {/* FOOTER */}  
  <footer className="footer">  
    <h2>ServiceNest.</h2>  
    <p>Smart Solutions for Every Home.</p>  
    <p>AI-Powered Home Services Booking Platform</p>  
    <p>  
      © 2026 ServiceNest. All Rights Reserved.  
    </p>  
  </footer>  


{/* LOGIN & REGISTER FORM */}
{authType && (
  <div className="modal">
    <div className="modal-card">
      <h2>
        {authType === "login" ? "Welcome Back!" : "Create Account"}
      </h2>

      {authType === "register" && (
        <>
          <input
            placeholder="Enter your name"
            value={authName}
            onChange={(e) => setAuthName(e.target.value)}
          />

          <input
  type="tel"
  placeholder="Enter 10-digit phone number"
  value={authPhone}
  maxLength={10}
  onChange={(e) =>
    setAuthPhone(e.target.value.replace(/\D/g, "").slice(0, 10))
  }
/>
        </>
      )}

     <input
  type="email"
  placeholder="Enter valid email (example@gmail.com)"
  value={authEmail}
  onChange={(e) => setAuthEmail(e.target.value)}
/>

      <input
        type="password"
        placeholder="Enter your password"
        value={authPassword}
        onChange={(e) => setAuthPassword(e.target.value)}
      />

      {authMessage && <p>{authMessage}</p>}

      <button
        className="primary"
        disabled={authLoading}
        onClick={handleAuth}
      >
        {authLoading
          ? "Please wait..."
          : authType === "login"
          ? "Login"
          : "Register"}
      </button>

      <button
        className="primary"
        onClick={() => {
          setAuthType("");
          setAuthMessage("");
        }}
      >
        Close
      </button>
    </div>
  </div>
)}


{/* BOOKING ERROR MESSAGE */}
{bookingError && (
  <div className="modal">
    <div className="modal-card">
      <div className="success-icon">⚠️</div>

      <h2>Booking Already Exists!</h2>

      <p>{bookingError}</p>

      <p>
        Please choose another available time slot.
      </p>

      <button
        className="primary"
        onClick={() => setBookingError("")}
      >
        Choose Another Slot
      </button>
    </div>
  </div>
)}

{/* BOOKING CONFIRMATION */}
{booking && (
  <div className="modal">
    <div className="modal-card">

      <div className="success-icon">✅</div>

      <h2>Booking Confirmed!</h2>

      <p>
        Your booking has been successfully confirmed.
      </p>

      <p>
        Provider: <strong>{booking.provider}</strong>
      </p>

      <p>
        Service: {booking.service}
      </p>

      <p>
        Time: {booking.slot}
      </p>

      <p>
        Price: {booking.price}
      </p>

      <button
        className="primary"
        onClick={() => {
          setBooking(null);
          setSelectedSlots((prev) => {
            const updated = { ...prev };
            delete updated[booking.providerId];
            return updated;
          });
        }}
      >
        Done
      </button>

    </div>
  </div>
)}


</div>

);
}

export default App;
