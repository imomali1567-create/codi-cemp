import { useEffect, useMemo, useState } from 'react';
import Header from './componentas/Header';
import Footer from './componentas/Footer';
import ProductCard from './componentas/ProductCard';
import { TRANSLATIONS } from './data/translations';
import {
  CAMPUS_BRANCHES,
  FAQ_ITEMS,
  INITIAL_COINSHOP_ITEMS,
  INITIAL_COURSES,
  INITIAL_GROUPS,
  INITIAL_PAYMENTS,
  INITIAL_STUDENTS,
  MENTORS_LIST,
  PARTNER_COMPANIES,
  REVENUE_CHART_DATA,
  ROADMAP_STEPS,
} from './data/mockData';
import './App.css';

const STORAGE_KEYS = {
  theme: 'codicemp_theme',
  lang: 'codicemp_lang',
  favorites: 'codicemp_favorites',
  coins: 'codicemp_wallet_coins',
  auth: 'codicemp_auth',
};

function formatCurrency(amount) {
  return `${Number(amount || 0).toLocaleString('uz-UZ').replace(/,/g, ' ')} so'm`;
}

export default function App() {
  // Core UI & Persistence State
  const [theme, setTheme] = useState(() => localStorage.getItem(STORAGE_KEYS.theme) || 'light');
  const [lang, setLang] = useState(() => localStorage.getItem(STORAGE_KEYS.lang) || 'uz');
  const [activePage, setActivePage] = useState('home');
  const [viewMode, setViewMode] = useState('landing'); // 'landing' | 'admin'
  const [adminPage, setAdminPage] = useState('dashboard'); // 'dashboard' | 'courses' | 'groups' | 'students' | 'payments'
  const [isAuthenticated, setIsAuthenticated] = useState(
    () => localStorage.getItem(STORAGE_KEYS.auth) === 'true'
  );

  // Domain Data State (shared between Landing & Admin Panel)
  const [courses, setCourses] = useState(INITIAL_COURSES);
  const [coinItems, setCoinItems] = useState(INITIAL_COINSHOP_ITEMS);
  const [groups, setGroups] = useState(INITIAL_GROUPS);
  const [students, setStudents] = useState(INITIAL_STUDENTS);
  const [payments, setPayments] = useState(INITIAL_PAYMENTS);

  // Favorites (Izbranniy) & Student Wallet State
  const [favorites, setFavorites] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.favorites);
      return saved ? JSON.parse(saved) : ['course-fe', 'coin-kbd'];
    } catch {
      return ['course-fe', 'coin-kbd'];
    }
  });
  const [walletCoins, setWalletCoins] = useState(() => {
    const saved = Number(localStorage.getItem(STORAGE_KEYS.coins));
    return Number.isFinite(saved) && saved > 0 ? saved : 2450;
  });
  const [coinOrders, setCoinOrders] = useState([]);

  // Landing Page Filters & Interactive State
  const [courseSearch, setCourseSearch] = useState('');
  const [courseCategory, setCourseCategory] = useState('All');
  const [courseLevel, setCourseLevel] = useState('All');
  const [courseSort, setCourseSort] = useState('popular');
  const [coinCategory, setCoinCategory] = useState('All');
  const [openFaqIndex, setOpenFaqIndex] = useState(0);
  const [selectedBranchId, setSelectedBranchId] = useState(CAMPUS_BRANCHES[0].id);

  // Contact Form State
  const [contactForm, setContactForm] = useState({
    name: '',
    phone: '',
    course: INITIAL_COURSES[0].title.uz,
    branch: CAMPUS_BRANCHES[0].name,
    message: '',
  });

  // Modals, Drawers & Notifications
  const [favoritesOpen, setFavoritesOpen] = useState(false);
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [loginError, setLoginError] = useState('');
  const [inspectModal, setInspectModal] = useState(null); // { item, variant }
  const [enrollModalCourse, setEnrollModalCourse] = useState(null);
  const [enrollForm, setEnrollForm] = useState({ name: '', phone: '' });
  const [toastMessage, setToastMessage] = useState('');

  // Admin Table Search & Modal State
  const [adminSearch, setAdminSearch] = useState('');
  const [paymentStatusFilter, setPaymentStatusFilter] = useState('All');
  const [adminModalType, setAdminModalType] = useState(null); // 'course' | 'group' | 'student' | 'payment'
  const [newCourseForm, setNewCourseForm] = useState({
    title: '',
    code: '',
    category: 'Frontend',
    level: 'Beginner',
    duration: '6 oy',
    mentor: 'Jamshidbek Karimov',
    price: '1600000',
  });
  const [newGroupForm, setNewGroupForm] = useState({
    name: '',
    course: 'Frontend Architecture',
    mentor: 'Jamshidbek Karimov',
    schedule: 'Dush / Chor / Jum · 16:00',
    room: 'Lab 202',
    capacity: '18',
  });
  const [newStudentForm, setNewStudentForm] = useState({
    name: '',
    phone: '+998 90 ',
    group: INITIAL_GROUPS[0].name,
    coins: '500',
  });
  const [newPaymentForm, setNewPaymentForm] = useState({
    student: INITIAL_STUDENTS[0].name,
    group: INITIAL_GROUPS[0].name,
    amount: '1650000',
    method: 'Payme',
    status: 'Paid',
  });

  const t = TRANSLATIONS[lang] || TRANSLATIONS.uz;

  // Sync Theme, Language, Favorites & Coins to DOM/LocalStorage
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(STORAGE_KEYS.theme, theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute('lang', lang);
    localStorage.setItem(STORAGE_KEYS.lang, lang);
  }, [lang]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.coins, String(walletCoins));
  }, [walletCoins]);

  useEffect(() => {
    if (!toastMessage) return undefined;
    const timer = setTimeout(() => setToastMessage(''), 3400);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const showToast = (msg) => {
    setToastMessage(msg);
  };

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const handleNavigate = (pageKey) => {
    setViewMode('landing');
    setActivePage(pageKey);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleFavorite = (itemId) => {
    setFavorites((prev) =>
      prev.includes(itemId) ? prev.filter((id) => id !== itemId) : [...prev, itemId]
    );
  };

  // Auth Handlers (Login: salom, Password: 0000)
  const handleLoginSubmit = (e) => {
    e.preventDefault();
    const user = loginForm.username.trim().toLowerCase();
    const pass = loginForm.password.trim();

    if (user === 'salom' && pass === '0000') {
      setIsAuthenticated(true);
      localStorage.setItem(STORAGE_KEYS.auth, 'true');
      setLoginError('');
      setLoginModalOpen(false);
      setLoginForm({ username: '', password: '' });
      setViewMode('admin');
      setAdminPage('dashboard');
      showToast(t.auth.welcomeToast);
    } else {
      setLoginError(t.auth.error);
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    localStorage.removeItem(STORAGE_KEYS.auth);
    setViewMode('landing');
    setActivePage('home');
  };

  const handleToggleAdminMode = () => {
    if (!isAuthenticated) {
      setLoginModalOpen(true);
      return;
    }
    setViewMode((prev) => (prev === 'admin' ? 'landing' : 'admin'));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Coinshop Redemption Handler
  const handleRedeemCoinItem = (item) => {
    if (item.stock <= 0) {
      showToast(t.coinshopPage.outOfStock);
      return;
    }
    if (walletCoins < item.coins) {
      showToast(t.coinshopPage.insufficientCoins);
      return;
    }

    setWalletCoins((prev) => prev - item.coins);
    setCoinItems((prev) =>
      prev.map((entry) =>
        entry.id === item.id ? { ...entry, stock: Math.max(0, entry.stock - 1) } : entry
      )
    );
    setCoinOrders((prev) => [
      {
        id: `ORD-${Date.now().toString().slice(-4)}`,
        title: item.title[lang] || item.title.uz,
        coins: item.coins,
        date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
      ...prev,
    ]);
    setInspectModal(null);
    showToast(t.coinshopPage.redeemSuccess);
  };

  const handlePrimaryCardAction = (item, variant) => {
    if (variant === 'course') {
      setEnrollModalCourse(item);
      setInspectModal(null);
    } else {
      handleRedeemCoinItem(item);
    }
  };

  const handleEnrollSubmit = (e) => {
    e.preventDefault();
    if (!enrollForm.name.trim() || !enrollForm.phone.trim()) return;

    const newInvoice = {
      id: `INV-${Math.floor(9100 + Math.random() * 899)}`,
      student: enrollForm.name.trim(),
      group: enrollModalCourse.code,
      amount: enrollModalCourse.price,
      method: 'Online Ariza',
      date: new Date().toISOString().slice(0, 10),
      status: 'Pending',
    };
    setPayments((prev) => [newInvoice, ...prev]);
    setEnrollForm({ name: '', phone: '' });
    setEnrollModalCourse(null);
    showToast(t.modals.enrollSuccess);
  };

  const handleContactSubmit = (e) => {
    e.preventDefault();
    if (!contactForm.name.trim() || !contactForm.phone.trim()) return;
    setContactForm({
      name: '',
      phone: '',
      course: courses[0]?.title.uz || '',
      branch: CAMPUS_BRANCHES[0].name,
      message: '',
    });
    showToast(t.contactPage.sentToast);
  };

  // Filtered Courses & Coinshop Items
  const courseCategories = useMemo(() => {
    const cats = Array.from(new Set(courses.map((c) => c.category)));
    return ['All', ...cats];
  }, [courses]);

  const coinCategories = useMemo(() => {
    const cats = Array.from(new Set(coinItems.map((c) => c.category)));
    return ['All', ...cats];
  }, [coinItems]);

  const filteredCourses = useMemo(() => {
    const query = courseSearch.trim().toLowerCase();
    const list = courses.filter((course) => {
      if (course.status !== 'Active' && viewMode === 'landing') return false;
      const matchesCat = courseCategory === 'All' || course.category === courseCategory;
      const matchesLvl = courseLevel === 'All' || course.level === courseLevel;
      const localizedTitle = (course.title?.[lang] || course.title?.uz || '').toLowerCase();
      const matchesQuery =
        !query ||
        localizedTitle.includes(query) ||
        course.mentor.toLowerCase().includes(query) ||
        course.accentTag.toLowerCase().includes(query) ||
        course.category.toLowerCase().includes(query);
      return matchesCat && matchesLvl && matchesQuery;
    });

    if (courseSort === 'price-asc') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (courseSort === 'price-desc') {
      return [...list].sort((a, b) => b.price - a.price);
    }
    return [...list].sort((a, b) => b.popularScore - a.popularScore);
  }, [courses, courseCategory, courseLevel, courseSearch, courseSort, lang, viewMode]);

  const filteredCoinItems = useMemo(() => {
    return coinItems.filter(
      (item) => coinCategory === 'All' || item.category === coinCategory
    );
  }, [coinItems, coinCategory]);

  // Resolved Favorites Lists
  const favoriteCourses = useMemo(
    () => courses.filter((c) => favorites.includes(c.id)),
    [courses, favorites]
  );
  const favoriteCoins = useMemo(
    () => coinItems.filter((item) => favorites.includes(item.id)),
    [coinItems, favorites]
  );

  // Admin Computed KPIs
  const adminStats = useMemo(() => {
    const activeGroupsCount = groups.filter((g) => g.status === 'Active').length;
    const paidSum = payments
      .filter((p) => p.status === 'Paid')
      .reduce((acc, p) => acc + Number(p.amount || 0), 0);
    const pendingSum = payments
      .filter((p) => p.status !== 'Paid')
      .reduce((acc, p) => acc + Number(p.amount || 0), 0);

    return {
      totalStudents: students.length + 312, // Real campus roster + live entries
      activeGroupsCount,
      paidSum,
      pendingSum,
    };
  }, [groups, payments, students]);

  // Admin CRUD Handlers
  const handleAddCourse = (e) => {
    e.preventDefault();
    if (!newCourseForm.title.trim()) return;
    const created = {
      id: `course-${Date.now()}`,
      code: (newCourseForm.code || 'NEW-IT').toUpperCase(),
      category: newCourseForm.category,
      level: newCourseForm.level,
      duration: newCourseForm.duration,
      lessons: 60,
      price: Number(newCourseForm.price) || 1500000,
      mentor: newCourseForm.mentor,
      popularScore: 90,
      status: 'Active',
      accentTag: `${newCourseForm.category} · Live`,
      title: {
        uz: newCourseForm.title,
        ru: newCourseForm.title,
        en: newCourseForm.title,
        it: newCourseForm.title,
      },
      description: {
        uz: "Admin panel orqali qo'shilgan zamonaviy amaliy IT kursi.",
        ru: 'Практический IT-курс, добавленный через панель администратора.',
        en: 'Practice-oriented IT program added via the Admin Panel.',
        it: 'Corso IT pratico aggiunto dal Pannello Admin.',
      },
      syllabus: [
        'Asosiy nazariya va vositalar',
        'Amaliy laboratoriya mashg‘ulotlari',
        'Portfolio loyiha va kod-revyu',
      ],
    };
    setCourses((prev) => [created, ...prev]);
    setAdminModalType(null);
    setNewCourseForm({
      title: '',
      code: '',
      category: 'Frontend',
      level: 'Beginner',
      duration: '6 oy',
      mentor: 'Jamshidbek Karimov',
      price: '1600000',
    });
    showToast(`${created.title.uz} — qo'shildi`);
  };

  const handleToggleCourseStatus = (courseId) => {
    setCourses((prev) =>
      prev.map((c) =>
        c.id === courseId ? { ...c, status: c.status === 'Active' ? 'Draft' : 'Active' } : c
      )
    );
  };

  const handleDeleteCourse = (courseId) => {
    setCourses((prev) => prev.filter((c) => c.id !== courseId));
  };

  const handleAddGroup = (e) => {
    e.preventDefault();
    if (!newGroupForm.name.trim()) return;
    const created = {
      id: `GRP-${Math.floor(110 + Math.random() * 889)}`,
      name: newGroupForm.name.trim(),
      course: newGroupForm.course,
      mentor: newGroupForm.mentor,
      schedule: newGroupForm.schedule,
      room: newGroupForm.room,
      enrolled: 1,
      capacity: Number(newGroupForm.capacity) || 18,
      status: 'Active',
    };
    setGroups((prev) => [created, ...prev]);
    setAdminModalType(null);
    setNewGroupForm({
      name: '',
      course: 'Frontend Architecture',
      mentor: 'Jamshidbek Karimov',
      schedule: 'Dush / Chor / Jum · 16:00',
      room: 'Lab 202',
      capacity: '18',
    });
    showToast(`${created.name} — yaratildi`);
  };

  const handleDeleteGroup = (groupId) => {
    setGroups((prev) => prev.filter((g) => g.id !== groupId));
  };

  const handleAddStudent = (e) => {
    e.preventDefault();
    if (!newStudentForm.name.trim()) return;
    const created = {
      id: `STU-${Math.floor(2100 + Math.random() * 899)}`,
      name: newStudentForm.name.trim(),
      phone: newStudentForm.phone.trim(),
      group: newStudentForm.group,
      coins: Number(newStudentForm.coins) || 0,
      attendance: 100,
      status: 'Active',
    };
    setStudents((prev) => [created, ...prev]);
    setAdminModalType(null);
    setNewStudentForm({
      name: '',
      phone: '+998 90 ',
      group: groups[0]?.name || 'FE-24 (Morning)',
      coins: '500',
    });
    showToast(`${created.name} — qo'shildi`);
  };

  const handleRewardStudentCoins = (studentId) => {
    setStudents((prev) =>
      prev.map((s) => (s.id === studentId ? { ...s, coins: s.coins + 50 } : s))
    );
  };

  const handleDeleteStudent = (studentId) => {
    setStudents((prev) => prev.filter((s) => s.id !== studentId));
  };

  const handleAddPayment = (e) => {
    e.preventDefault();
    if (!newPaymentForm.student.trim()) return;
    const created = {
      id: `INV-${Math.floor(9200 + Math.random() * 799)}`,
      student: newPaymentForm.student.trim(),
      group: newPaymentForm.group,
      amount: Number(newPaymentForm.amount) || 1500000,
      method: newPaymentForm.method,
      date: new Date().toISOString().slice(0, 10),
      status: newPaymentForm.status,
    };
    setPayments((prev) => [created, ...prev]);
    setAdminModalType(null);
    showToast(`${created.id} — saqlandi`);
  };

  const handleMarkPaymentPaid = (paymentId) => {
    setPayments((prev) =>
      prev.map((p) => (p.id === paymentId ? { ...p, status: 'Paid' } : p))
    );
  };

  const activeBranch =
    CAMPUS_BRANCHES.find((b) => b.id === selectedBranchId) || CAMPUS_BRANCHES[0];

  // ============================================================================
  // RENDERERS: LANDING PAGES
  // ============================================================================

  const renderHomePage = () => (
    <>
      {/* 1. Architectural Hero */}
      <section className="cc-hero">
        <div className="cc-container cc-hero-grid">
          <div className="cc-hero-content">
            <div className="cc-eyebrow-row">
              <span className="cc-live-dot" aria-hidden="true" />
              <span className="cc-eyebrow">{t.hero.eyebrow}</span>
            </div>
            <h1 className="cc-hero-title">{t.hero.title}</h1>
            <p className="cc-hero-subtitle">{t.hero.subtitle}</p>

            <div className="cc-hero-cta-row">
              <button
                type="button"
                className="cc-btn cc-btn-primary cc-btn-lg"
                onClick={() => handleNavigate('courses')}
              >
                {t.hero.primaryCta}
              </button>
              <button
                type="button"
                className="cc-btn cc-btn-outline cc-btn-lg"
                onClick={() => handleNavigate('contact')}
              >
                {t.hero.secondaryCta}
              </button>
            </div>

            <div className="cc-cohort-banner">
              <span className="cc-pill cc-pill-accent">{t.brand.badge}</span>
              <div>
                <strong>{t.hero.cohortLabel}:</strong> {t.hero.cohortDate}
              </div>
            </div>
          </div>

          {/* Right Column: Structured Engineering Terminal Schematic */}
          <div className="cc-terminal-card" aria-label="Academy Engineering Track Preview">
            <div className="cc-terminal-bar">
              <div className="cc-terminal-dots" aria-hidden="true">
                <span />
                <span />
                <span />
              </div>
              <span className="cc-terminal-title">{t.hero.terminalTitle}</span>
              <span className="cc-code-tag">v2.6</span>
            </div>

            <div className="cc-terminal-body">
              <pre className="cc-code-block">
                <code>
                  {`const academy = {
  brand: "Codi Cemp",
  tracks: ["Frontend", "Backend", "AI", "UI/UX"],
  rewardSystem: "Codi Coin (CC)",
  placementRate: "88%",
  nextCohort: "24-Dec-2026"
};

async function graduateStudent(student) {
  await student.completeBootcamp({ projects: 5 });
  await student.passCodeReviews({ mentor: "Senior" });
  return student.redeemOrLaunchCareer();
}`}
                </code>
              </pre>

              <div className="cc-terminal-metrics">
                <div className="cc-term-stat">
                  <span>Active Groups</span>
                  <strong>{groups.length} Live</strong>
                </div>
                <div className="cc-term-stat">
                  <span>Wallet Demo</span>
                  <strong>{walletCoins.toLocaleString()} CC</strong>
                </div>
                <div className="cc-term-stat">
                  <span>Admin Access</span>
                  <strong>salom / 0000</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Key Outcomes Strip */}
      <section className="cc-stats-band">
        <div className="cc-container cc-stats-grid">
          <div className="cc-stat-cell">
            <strong>1,840+</strong>
            <span>{t.stats.graduates}</span>
          </div>
          <div className="cc-stat-cell">
            <strong>88%</strong>
            <span>{t.stats.employment}</span>
          </div>
          <div className="cc-stat-cell">
            <strong>34</strong>
            <span>{t.stats.mentors}</span>
          </div>
          <div className="cc-stat-cell">
            <strong>45+</strong>
            <span>{t.stats.partners}</span>
          </div>
        </div>
      </section>

      {/* 3. Pillars Section */}
      <section className="cc-section">
        <div className="cc-container">
          <div className="cc-section-head">
            <span className="cc-eyebrow">{t.pillars.eyebrow}</span>
            <h2>{t.pillars.title}</h2>
            <p>{t.pillars.subtitle}</p>
          </div>

          <div className="cc-pillars-grid">
            {t.pillars.items.map((item) => (
              <div key={item.code} className="cc-pillar-card">
                <span className="cc-pillar-num">{item.code}</span>
                <h3>{item.title}</h3>
                <p>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Featured Courses Preview */}
      <section className="cc-section cc-section-alt">
        <div className="cc-container">
          <div className="cc-section-head cc-section-head-row">
            <div>
              <span className="cc-eyebrow">{t.homeSections.featuredEyebrow}</span>
              <h2>{t.homeSections.featuredTitle}</h2>
            </div>
            <button
              type="button"
              className="cc-btn cc-btn-outline"
              onClick={() => handleNavigate('courses')}
            >
              {t.homeSections.featuredAction} →
            </button>
          </div>

          <div className="cc-cards-grid">
            {courses.slice(0, 3).map((course) => (
              <ProductCard
                key={course.id}
                item={course}
                variant="course"
                lang={lang}
                t={t}
                isFavorite={favorites.includes(course.id)}
                onToggleFavorite={handleToggleFavorite}
                onInspect={(item, variant) => setInspectModal({ item, variant })}
                onPrimaryAction={handlePrimaryCardAction}
                formatCurrency={formatCurrency}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 5. Codi Coin Ecosystem & Coinshop Preview */}
      <section className="cc-section">
        <div className="cc-container">
          <div className="cc-section-head cc-section-head-row">
            <div>
              <span className="cc-eyebrow">{t.homeSections.coinEyebrow}</span>
              <h2>{t.homeSections.coinTitle}</h2>
              <p>{t.homeSections.coinSubtitle}</p>
            </div>
            <button
              type="button"
              className="cc-btn cc-btn-primary"
              onClick={() => handleNavigate('coinshop')}
            >
              {t.homeSections.coinAction} →
            </button>
          </div>

          <div className="cc-cards-grid">
            {coinItems.slice(0, 3).map((item) => (
              <ProductCard
                key={item.id}
                item={item}
                variant="coin"
                lang={lang}
                t={t}
                isFavorite={favorites.includes(item.id)}
                onToggleFavorite={handleToggleFavorite}
                onInspect={(target, variant) => setInspectModal({ item: target, variant })}
                onPrimaryAction={handlePrimaryCardAction}
                formatCurrency={formatCurrency}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 6. 6-Month Learning Roadmap */}
      <section className="cc-section cc-section-alt">
        <div className="cc-container">
          <div className="cc-section-head">
            <span className="cc-eyebrow">{t.homeSections.roadmapEyebrow}</span>
            <h2>{t.homeSections.roadmapTitle}</h2>
          </div>

          <div className="cc-roadmap-grid">
            {ROADMAP_STEPS.map((step) => (
              <div key={step.phase} className="cc-roadmap-card">
                <span className="cc-code-tag">{step.phase}</span>
                <h3>{step.title[lang] || step.title.uz}</h3>
                <p>{step.desc[lang] || step.desc.uz}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. FAQ Accordion */}
      <section className="cc-section">
        <div className="cc-container cc-faq-layout">
          <div className="cc-section-head">
            <span className="cc-eyebrow">{t.homeSections.faqEyebrow}</span>
            <h2>{t.homeSections.faqTitle}</h2>
          </div>

          <div className="cc-faq-list">
            {FAQ_ITEMS.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div key={idx} className={`cc-faq-item ${isOpen ? 'is-open' : ''}`}>
                  <button
                    type="button"
                    className="cc-faq-question"
                    onClick={() => setOpenFaqIndex(isOpen ? -1 : idx)}
                    aria-expanded={isOpen}
                  >
                    <span>{faq.q[lang] || faq.q.uz}</span>
                    <span className="cc-faq-icon">{isOpen ? '−' : '+'}</span>
                  </button>
                  {isOpen && <div className="cc-faq-answer">{faq.a[lang] || faq.a.uz}</div>}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8. Solid Architectural CTA Band */}
      <section className="cc-cta-band">
        <div className="cc-container cc-cta-inner">
          <div>
            <h2>{t.homeSections.ctaTitle}</h2>
            <p>{t.homeSections.ctaDesc}</p>
          </div>
          <button
            type="button"
            className="cc-btn cc-btn-primary cc-btn-lg"
            onClick={() => handleNavigate('contact')}
          >
            {t.homeSections.ctaBtn}
          </button>
        </div>
      </section>
    </>
  );

  const renderCoursesPage = () => (
    <section className="cc-section cc-page-top">
      <div className="cc-container">
        <div className="cc-page-header">
          <span className="cc-eyebrow">{t.coursesPage.eyebrow}</span>
          <h1>{t.coursesPage.title}</h1>
          <p>{t.coursesPage.subtitle}</p>
        </div>

        {/* Filter & Search Toolbar */}
        <div className="cc-toolbar">
          <div className="cc-search-box">
            <input
              type="search"
              value={courseSearch}
              onChange={(e) => setCourseSearch(e.target.value)}
              placeholder={t.coursesPage.searchPlaceholder}
              aria-label={t.coursesPage.searchPlaceholder}
            />
          </div>

          <div className="cc-toolbar-selects">
            <select
              value={courseLevel}
              onChange={(e) => setCourseLevel(e.target.value)}
              aria-label="Filter by level"
            >
              <option value="All">{t.coursesPage.allLevels}</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Pro">Pro</option>
            </select>

            <select
              value={courseSort}
              onChange={(e) => setCourseSort(e.target.value)}
              aria-label="Sort courses"
            >
              <option value="popular">{t.coursesPage.sortPopular}</option>
              <option value="price-asc">{t.coursesPage.sortPriceAsc}</option>
              <option value="price-desc">{t.coursesPage.sortPriceDesc}</option>
            </select>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="cc-filter-row">
          <div className="cc-filter-pills">
            {courseCategories.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`cc-filter-pill ${courseCategory === cat ? 'is-active' : ''}`}
                onClick={() => setCourseCategory(cat)}
              >
                {cat === 'All' ? t.coursesPage.allCategories : cat}
              </button>
            ))}
          </div>
          <span className="cc-results-count">
            <strong>{filteredCourses.length}</strong> {t.coursesPage.foundCount}
          </span>
        </div>

        {/* Courses Grid */}
        {filteredCourses.length > 0 ? (
          <div className="cc-cards-grid">
            {filteredCourses.map((course) => (
              <ProductCard
                key={course.id}
                item={course}
                variant="course"
                lang={lang}
                t={t}
                isFavorite={favorites.includes(course.id)}
                onToggleFavorite={handleToggleFavorite}
                onInspect={(item, variant) => setInspectModal({ item, variant })}
                onPrimaryAction={handlePrimaryCardAction}
                formatCurrency={formatCurrency}
              />
            ))}
          </div>
        ) : (
          <div className="cc-empty-state">
            <h3>{t.coursesPage.emptyTitle}</h3>
            <p>{t.coursesPage.emptyDesc}</p>
            <button
              type="button"
              className="cc-btn cc-btn-outline"
              onClick={() => {
                setCourseSearch('');
                setCourseCategory('All');
                setCourseLevel('All');
              }}
            >
              {t.coursesPage.resetFilters}
            </button>
          </div>
        )}
      </div>
    </section>
  );

  const renderCoinshopPage = () => (
    <section className="cc-section cc-page-top">
      <div className="cc-container">
        <div className="cc-page-header">
          <span className="cc-eyebrow">{t.coinshopPage.eyebrow}</span>
          <h1>{t.coinshopPage.title}</h1>
          <p>{t.coinshopPage.subtitle}</p>
        </div>

        {/* Student Wallet + Coin Earning Rules */}
        <div className="cc-coin-dashboard">
          <div className="cc-wallet-box">
            <span>{t.coinshopPage.walletLabel}</span>
            <strong className="cc-wallet-balance">
              {walletCoins.toLocaleString()} {t.card.coinsUnit}
            </strong>
            <div className="cc-wallet-actions">
              <button
                type="button"
                className="cc-btn cc-btn-outline cc-btn-sm"
                onClick={() => setWalletCoins((prev) => prev + 100)}
              >
                +100 CC (Demo Bonus)
              </button>
            </div>
          </div>

          <div className="cc-rules-box">
            <h3>{t.coinshopPage.earnRulesTitle}</h3>
            <div className="cc-rules-chips">
              <span>{t.coinshopPage.ruleHomework}</span>
              <span>{t.coinshopPage.ruleAttendance}</span>
              <span>{t.coinshopPage.ruleHackathon}</span>
            </div>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="cc-filter-row">
          <div className="cc-filter-pills">
            {coinCategories.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`cc-filter-pill ${coinCategory === cat ? 'is-active' : ''}`}
                onClick={() => setCoinCategory(cat)}
              >
                {cat === 'All' ? t.coursesPage.allCategories : cat}
              </button>
            ))}
          </div>
        </div>

        {/* Coinshop Items Grid */}
        <div className="cc-cards-grid">
          {filteredCoinItems.map((item) => (
            <ProductCard
              key={item.id}
              item={item}
              variant="coin"
              lang={lang}
              t={t}
              isFavorite={favorites.includes(item.id)}
              onToggleFavorite={handleToggleFavorite}
              onInspect={(target, variant) => setInspectModal({ item: target, variant })}
              onPrimaryAction={handlePrimaryCardAction}
              formatCurrency={formatCurrency}
            />
          ))}
        </div>

        {/* Redemption Order History */}
        <div className="cc-orders-panel">
          <h3>{t.coinshopPage.historyTitle}</h3>
          {coinOrders.length === 0 ? (
            <p className="cc-muted-text">{t.coinshopPage.noOrders}</p>
          ) : (
            <div className="cc-orders-list">
              {coinOrders.map((order) => (
                <div key={order.id} className="cc-order-row">
                  <span className="cc-code-tag">{order.id}</span>
                  <strong>{order.title}</strong>
                  <span className="cc-coin-amount">
                    −{order.coins} {t.card.coinsUnit}
                  </span>
                  <span className="cc-muted-text">{order.date}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );

  const renderAboutPage = () => (
    <section className="cc-section cc-page-top">
      <div className="cc-container">
        <div className="cc-page-header">
          <span className="cc-eyebrow">{t.aboutPage.eyebrow}</span>
          <h1>{t.aboutPage.title}</h1>
          <p>{t.aboutPage.subtitle}</p>
        </div>

        {/* Mission Block */}
        <div className="cc-about-mission">
          <div className="cc-mission-card">
            <h2>{t.aboutPage.missionTitle}</h2>
            <p>{t.aboutPage.missionBody}</p>
          </div>
          <div className="cc-about-metrics">
            <div>
              <strong>2021</strong>
              <span>Founded</span>
            </div>
            <div>
              <strong>2</strong>
              <span>Tashkent Campuses</span>
            </div>
            <div>
              <strong>24/7</strong>
              <span>Coworking Labs</span>
            </div>
            <div>
              <strong>88%</strong>
              <span>Job Offer Rate</span>
            </div>
          </div>
        </div>

        {/* Campus Facilities */}
        <div className="cc-section-spacer">
          <div className="cc-section-head">
            <span className="cc-eyebrow">{t.aboutPage.campusEyebrow}</span>
            <h2>{t.aboutPage.campusTitle}</h2>
          </div>
          <div className="cc-pillars-grid">
            <div className="cc-pillar-card">
              <span className="cc-pillar-num">LAB 01</span>
              <h3>24/7 Engineering Coworking</h3>
              <p>Gigabit fiber internet, 4K external monitors, ergonomic desks va kechki amaliyot zonalari.</p>
            </div>
            <div className="cc-pillar-card">
              <span className="cc-pillar-num">LAB 02</span>
              <h3>Code Review Rooms</h3>
              <p>Mentorlar bilan 1-ga-1 arxitektura muhokamalari va texnik mock-intervyu xonalari.</p>
            </div>
            <div className="cc-pillar-card">
              <span className="cc-pillar-num">LAB 03</span>
              <h3>Demo Day Auditorium</h3>
              <p>Har oy 120 kishilik zalda xakatonlar, tech-talklar va bitiruv loyihalari himoyasi.</p>
            </div>
            <div className="cc-pillar-card">
              <span className="cc-pillar-num">LAB 04</span>
              <h3>Career & HR Lounge</h3>
              <p>Hamkor IT kompaniyalar rekruterlari bilan jonli suhbat va stajirovka tanlovlari.</p>
            </div>
          </div>
        </div>

        {/* Senior Mentors Directory */}
        <div className="cc-section-spacer">
          <div className="cc-section-head">
            <span className="cc-eyebrow">{t.aboutPage.mentorsEyebrow}</span>
            <h2>{t.aboutPage.mentorsTitle}</h2>
          </div>
          <div className="cc-mentors-grid">
            {MENTORS_LIST.map((mentor) => (
              <div key={mentor.id} className="cc-mentor-card">
                <div className="cc-mentor-avatar" aria-hidden="true">
                  {mentor.name
                    .split(' ')
                    .map((n) => n[0])
                    .join('')}
                </div>
                <h3>{mentor.name}</h3>
                <p className="cc-mentor-role">{mentor.role}</p>
                <p className="cc-muted-text">{mentor.exp}</p>
                <div className="cc-stack-tags">
                  {mentor.stack.map((tech) => (
                    <span key={tech} className="cc-code-tag">
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Hiring Partners */}
        <div className="cc-section-spacer">
          <div className="cc-section-head">
            <span className="cc-eyebrow">{t.aboutPage.partnersEyebrow}</span>
            <h2>{t.aboutPage.partnersTitle}</h2>
          </div>
          <div className="cc-partners-grid">
            {PARTNER_COMPANIES.map((company) => (
              <div key={company} className="cc-partner-tile">
                {company}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );

  const renderContactPage = () => (
    <section className="cc-section cc-page-top">
      <div className="cc-container">
        <div className="cc-page-header">
          <span className="cc-eyebrow">{t.contactPage.eyebrow}</span>
          <h1>{t.contactPage.title}</h1>
          <p>{t.contactPage.subtitle}</p>
        </div>

        <div className="cc-contact-grid">
          {/* Consultation Form */}
          <form className="cc-contact-form" onSubmit={handleContactSubmit}>
            <h2>{t.contactPage.formTitle}</h2>

            <div className="cc-form-group">
              <label htmlFor="contact-name">{t.contactPage.nameLabel}</label>
              <input
                id="contact-name"
                type="text"
                required
                value={contactForm.name}
                onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                placeholder={t.contactPage.namePlaceholder}
              />
            </div>

            <div className="cc-form-group">
              <label htmlFor="contact-phone">{t.contactPage.phoneLabel}</label>
              <input
                id="contact-phone"
                type="tel"
                required
                value={contactForm.phone}
                onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })}
                placeholder={t.contactPage.phonePlaceholder}
              />
            </div>

            <div className="cc-form-row-2">
              <div className="cc-form-group">
                <label htmlFor="contact-course">{t.contactPage.courseLabel}</label>
                <select
                  id="contact-course"
                  value={contactForm.course}
                  onChange={(e) => setContactForm({ ...contactForm, course: e.target.value })}
                >
                  {courses.map((c) => (
                    <option key={c.id} value={c.title[lang] || c.title.uz}>
                      {c.title[lang] || c.title.uz}
                    </option>
                  ))}
                </select>
              </div>

              <div className="cc-form-group">
                <label htmlFor="contact-branch">{t.contactPage.branchLabel}</label>
                <select
                  id="contact-branch"
                  value={contactForm.branch}
                  onChange={(e) => setContactForm({ ...contactForm, branch: e.target.value })}
                >
                  {CAMPUS_BRANCHES.map((b) => (
                    <option key={b.id} value={b.name}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="cc-form-group">
              <label htmlFor="contact-msg">{t.contactPage.messageLabel}</label>
              <textarea
                id="contact-msg"
                rows="4"
                value={contactForm.message}
                onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                placeholder={t.contactPage.messagePlaceholder}
              />
            </div>

            <button type="submit" className="cc-btn cc-btn-primary cc-btn-lg cc-btn-full">
              {t.contactPage.submitBtn}
            </button>
          </form>

          {/* Campus Branches Panel */}
          <div className="cc-branches-panel">
            <h2>{t.contactPage.branchesTitle}</h2>
            <p className="cc-muted-text">{t.contactPage.hoursLabel}</p>

            <div className="cc-branch-tabs">
              {CAMPUS_BRANCHES.map((branch) => (
                <button
                  key={branch.id}
                  type="button"
                  className={`cc-filter-pill ${selectedBranchId === branch.id ? 'is-active' : ''}`}
                  onClick={() => setSelectedBranchId(branch.id)}
                >
                  {branch.name}
                </button>
              ))}
            </div>

            <div className="cc-branch-detail-card">
              <span className="cc-code-tag">{activeBranch.metro}</span>
              <h3>{activeBranch.name}</h3>
              <dl className="cc-branch-dl">
                <div>
                  <dt>Manzil</dt>
                  <dd>{activeBranch.address}</dd>
                </div>
                <div>
                  <dt>Telefon</dt>
                  <dd>{activeBranch.phone}</dd>
                </div>
                <div>
                  <dt>Email</dt>
                  <dd>{activeBranch.email}</dd>
                </div>
                <div>
                  <dt>Kampus</dt>
                  <dd>{activeBranch.labs}</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </div>
    </section>
  );

  // ============================================================================
  // RENDERER: ADMIN PANEL (WITH PERSISTENT SIDEBAR FOR 5 PAGES)
  // ============================================================================

  const renderAdminPanel = () => {
    const sidebarItems = [
      { key: 'dashboard', label: t.admin.pages.dashboard, code: '01' },
      { key: 'courses', label: t.admin.pages.courses, code: '02' },
      { key: 'groups', label: t.admin.pages.groups, code: '03' },
      { key: 'students', label: t.admin.pages.students, code: '04' },
      { key: 'payments', label: t.admin.pages.payments, code: '05' },
    ];

    const query = adminSearch.trim().toLowerCase();

    return (
      <div className="cc-admin-layout">
        {/* Sidebar Navigation */}
        <aside className="cc-admin-sidebar" aria-label="Admin sidebar navigation">
          <div className="cc-admin-sidebar-head">
            <span className="cc-pill cc-pill-accent">{t.admin.roleBadge}</span>
            <h2>{t.admin.panelTitle}</h2>
            <p>{t.admin.sidebarTitle}</p>
          </div>

          <nav className="cc-admin-sidebar-nav">
            {sidebarItems.map((item) => (
              <button
                key={item.key}
                type="button"
                className={`cc-sidebar-link ${adminPage === item.key ? 'is-active' : ''}`}
                onClick={() => {
                  setAdminPage(item.key);
                  setAdminSearch('');
                }}
              >
                <span className="cc-sidebar-code">{item.code}</span>
                <span>{item.label}</span>
              </button>
            ))}
          </nav>

          <div className="cc-admin-sidebar-foot">
            <button
              type="button"
              className="cc-btn cc-btn-outline cc-btn-sm cc-btn-full"
              onClick={() => setViewMode('landing')}
            >
              ← {t.nav.backToSite}
            </button>
          </div>
        </aside>

        {/* Admin Main Content Area */}
        <div className="cc-admin-main">
          {/* 1. Admin Dashboard (Bosh sahifa) */}
          {adminPage === 'dashboard' && (
            <div className="cc-admin-section">
              <div className="cc-admin-topbar">
                <h1>{t.admin.pages.dashboard}</h1>
                <span className="cc-code-tag">Login: salom · Live State</span>
              </div>

              <div className="cc-kpi-grid">
                <div className="cc-kpi-card">
                  <span>{t.admin.kpis.totalStudents}</span>
                  <strong>{adminStats.totalStudents}</strong>
                </div>
                <div className="cc-kpi-card">
                  <span>{t.admin.kpis.activeGroups}</span>
                  <strong>{adminStats.activeGroupsCount}</strong>
                </div>
                <div className="cc-kpi-card">
                  <span>{t.admin.kpis.monthlyRevenue}</span>
                  <strong>{formatCurrency(adminStats.paidSum)}</strong>
                </div>
                <div className="cc-kpi-card">
                  <span>{t.admin.kpis.pendingPayments}</span>
                  <strong>{formatCurrency(adminStats.pendingSum)}</strong>
                </div>
              </div>

              {/* Solid Architectural Bar Chart (Zero Gradients) */}
              <div className="cc-admin-card">
                <h3>{t.admin.chartTitle}</h3>
                <div className="cc-bar-chart" role="img" aria-label={t.admin.chartTitle}>
                  {REVENUE_CHART_DATA.map((bar) => (
                    <div key={bar.month} className="cc-bar-col">
                      <span className="cc-bar-val">{bar.value}M</span>
                      <div className="cc-bar-track">
                        <div
                          className="cc-bar-fill"
                          style={{ height: `${Math.round((bar.value / 320) * 100)}%` }}
                        />
                      </div>
                      <span className="cc-bar-label">{bar.month}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recent Payments Snapshot */}
              <div className="cc-admin-card">
                <h3>{t.admin.recentTitle}</h3>
                <div className="cc-table-wrap">
                  <table className="cc-table">
                    <thead>
                      <tr>
                        <th>{t.admin.cols.id}</th>
                        <th>{t.admin.cols.student}</th>
                        <th>{t.admin.cols.group}</th>
                        <th>{t.admin.cols.amount}</th>
                        <th>{t.admin.cols.status}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {payments.slice(0, 4).map((pay) => (
                        <tr key={pay.id}>
                          <td className="cc-mono">{pay.id}</td>
                          <td>{pay.student}</td>
                          <td>{pay.group}</td>
                          <td>{formatCurrency(pay.amount)}</td>
                          <td>
                            <span
                              className={`cc-status-badge is-${pay.status.toLowerCase()}`}
                            >
                              {pay.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* 2. Kurslar ro'yxati */}
          {adminPage === 'courses' && (
            <div className="cc-admin-section">
              <div className="cc-admin-topbar">
                <h1>{t.admin.pages.courses}</h1>
                <button
                  type="button"
                  className="cc-btn cc-btn-primary cc-btn-sm"
                  onClick={() => setAdminModalType('course')}
                >
                  {t.admin.addCourse}
                </button>
              </div>

              <div className="cc-admin-toolbar">
                <input
                  type="search"
                  value={adminSearch}
                  onChange={(e) => setAdminSearch(e.target.value)}
                  placeholder={t.admin.searchTable}
                />
              </div>

              <div className="cc-admin-card cc-table-wrap">
                <table className="cc-table">
                  <thead>
                    <tr>
                      <th>{t.admin.cols.id}</th>
                      <th>{t.admin.cols.name}</th>
                      <th>{t.admin.cols.category}</th>
                      <th>{t.admin.cols.mentor}</th>
                      <th>{t.admin.cols.duration}</th>
                      <th>{t.admin.cols.price}</th>
                      <th>{t.admin.cols.status}</th>
                      <th>{t.admin.cols.actions}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {courses
                      .filter((c) => {
                        const title = (c.title[lang] || c.title.uz).toLowerCase();
                        return (
                          !query ||
                          title.includes(query) ||
                          c.mentor.toLowerCase().includes(query) ||
                          c.code.toLowerCase().includes(query)
                        );
                      })
                      .map((course) => (
                        <tr key={course.id}>
                          <td className="cc-mono">{course.code}</td>
                          <td>
                            <strong>{course.title[lang] || course.title.uz}</strong>
                          </td>
                          <td>{course.category}</td>
                          <td>{course.mentor}</td>
                          <td>{course.duration}</td>
                          <td>{formatCurrency(course.price)}</td>
                          <td>
                            <button
                              type="button"
                              className={`cc-status-badge is-${course.status.toLowerCase()}`}
                              onClick={() => handleToggleCourseStatus(course.id)}
                            >
                              {course.status === 'Active'
                                ? t.admin.statusActive
                                : t.admin.statusDraft}
                            </button>
                          </td>
                          <td>
                            <button
                              type="button"
                              className="cc-btn cc-btn-danger cc-btn-xs"
                              onClick={() => handleDeleteCourse(course.id)}
                            >
                              {t.admin.delete}
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 3. Guruhlar ro'yxati */}
          {adminPage === 'groups' && (
            <div className="cc-admin-section">
              <div className="cc-admin-topbar">
                <h1>{t.admin.pages.groups}</h1>
                <button
                  type="button"
                  className="cc-btn cc-btn-primary cc-btn-sm"
                  onClick={() => setAdminModalType('group')}
                >
                  {t.admin.addGroup}
                </button>
              </div>

              <div className="cc-admin-toolbar">
                <input
                  type="search"
                  value={adminSearch}
                  onChange={(e) => setAdminSearch(e.target.value)}
                  placeholder={t.admin.searchTable}
                />
              </div>

              <div className="cc-admin-card cc-table-wrap">
                <table className="cc-table">
                  <thead>
                    <tr>
                      <th>{t.admin.cols.id}</th>
                      <th>{t.admin.cols.group}</th>
                      <th>{t.admin.cols.category}</th>
                      <th>{t.admin.cols.mentor}</th>
                      <th>{t.admin.cols.schedule}</th>
                      <th>{t.admin.cols.room}</th>
                      <th>{t.admin.cols.capacity}</th>
                      <th>{t.admin.cols.actions}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {groups
                      .filter(
                        (g) =>
                          !query ||
                          g.name.toLowerCase().includes(query) ||
                          g.course.toLowerCase().includes(query) ||
                          g.mentor.toLowerCase().includes(query)
                      )
                      .map((grp) => (
                        <tr key={grp.id}>
                          <td className="cc-mono">{grp.id}</td>
                          <td>
                            <strong>{grp.name}</strong>
                          </td>
                          <td>{grp.course}</td>
                          <td>{grp.mentor}</td>
                          <td>{grp.schedule}</td>
                          <td>{grp.room}</td>
                          <td>
                            <div className="cc-capacity-cell">
                              <span>
                                {grp.enrolled}/{grp.capacity}
                              </span>
                              <div className="cc-progress-track">
                                <div
                                  className="cc-progress-fill"
                                  style={{
                                    width: `${Math.min(
                                      100,
                                      Math.round((grp.enrolled / grp.capacity) * 100)
                                    )}%`,
                                  }}
                                />
                              </div>
                            </div>
                          </td>
                          <td>
                            <button
                              type="button"
                              className="cc-btn cc-btn-danger cc-btn-xs"
                              onClick={() => handleDeleteGroup(grp.id)}
                            >
                              {t.admin.delete}
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 4. O'quvchilar ro'yxati */}
          {adminPage === 'students' && (
            <div className="cc-admin-section">
              <div className="cc-admin-topbar">
                <h1>{t.admin.pages.students}</h1>
                <button
                  type="button"
                  className="cc-btn cc-btn-primary cc-btn-sm"
                  onClick={() => setAdminModalType('student')}
                >
                  {t.admin.addStudent}
                </button>
              </div>

              <div className="cc-admin-toolbar">
                <input
                  type="search"
                  value={adminSearch}
                  onChange={(e) => setAdminSearch(e.target.value)}
                  placeholder={t.admin.searchTable}
                />
              </div>

              <div className="cc-admin-card cc-table-wrap">
                <table className="cc-table">
                  <thead>
                    <tr>
                      <th>{t.admin.cols.id}</th>
                      <th>{t.admin.cols.student}</th>
                      <th>{t.admin.cols.phone}</th>
                      <th>{t.admin.cols.group}</th>
                      <th>{t.admin.cols.coins}</th>
                      <th>{t.admin.cols.attendance}</th>
                      <th>{t.admin.cols.actions}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {students
                      .filter(
                        (s) =>
                          !query ||
                          s.name.toLowerCase().includes(query) ||
                          s.group.toLowerCase().includes(query) ||
                          s.id.toLowerCase().includes(query)
                      )
                      .map((stu) => (
                        <tr key={stu.id}>
                          <td className="cc-mono">{stu.id}</td>
                          <td>
                            <strong>{stu.name}</strong>
                          </td>
                          <td>{stu.phone}</td>
                          <td>{stu.group}</td>
                          <td className="cc-coin-amount">{stu.coins.toLocaleString()} CC</td>
                          <td>{stu.attendance}%</td>
                          <td>
                            <div className="cc-table-actions">
                              <button
                                type="button"
                                className="cc-btn cc-btn-outline cc-btn-xs"
                                onClick={() => handleRewardStudentCoins(stu.id)}
                              >
                                {t.admin.giveCoins}
                              </button>
                              <button
                                type="button"
                                className="cc-btn cc-btn-danger cc-btn-xs"
                                onClick={() => handleDeleteStudent(stu.id)}
                              >
                                {t.admin.delete}
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 5. To'lovlar */}
          {adminPage === 'payments' && (
            <div className="cc-admin-section">
              <div className="cc-admin-topbar">
                <h1>{t.admin.pages.payments}</h1>
                <button
                  type="button"
                  className="cc-btn cc-btn-primary cc-btn-sm"
                  onClick={() => setAdminModalType('payment')}
                >
                  {t.admin.addPayment}
                </button>
              </div>

              <div className="cc-admin-toolbar cc-admin-toolbar-split">
                <input
                  type="search"
                  value={adminSearch}
                  onChange={(e) => setAdminSearch(e.target.value)}
                  placeholder={t.admin.searchTable}
                />
                <div className="cc-filter-pills">
                  {['All', 'Paid', 'Pending', 'Overdue'].map((st) => (
                    <button
                      key={st}
                      type="button"
                      className={`cc-filter-pill ${paymentStatusFilter === st ? 'is-active' : ''}`}
                      onClick={() => setPaymentStatusFilter(st)}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              <div className="cc-admin-card cc-table-wrap">
                <table className="cc-table">
                  <thead>
                    <tr>
                      <th>{t.admin.cols.id}</th>
                      <th>{t.admin.cols.student}</th>
                      <th>{t.admin.cols.group}</th>
                      <th>{t.admin.cols.amount}</th>
                      <th>{t.admin.cols.method}</th>
                      <th>{t.admin.cols.date}</th>
                      <th>{t.admin.cols.status}</th>
                      <th>{t.admin.cols.actions}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {payments
                      .filter((p) => {
                        const matchStatus =
                          paymentStatusFilter === 'All' || p.status === paymentStatusFilter;
                        const matchQuery =
                          !query ||
                          p.student.toLowerCase().includes(query) ||
                          p.id.toLowerCase().includes(query) ||
                          p.group.toLowerCase().includes(query);
                        return matchStatus && matchQuery;
                      })
                      .map((pay) => (
                        <tr key={pay.id}>
                          <td className="cc-mono">{pay.id}</td>
                          <td>
                            <strong>{pay.student}</strong>
                          </td>
                          <td>{pay.group}</td>
                          <td>{formatCurrency(pay.amount)}</td>
                          <td>{pay.method}</td>
                          <td>{pay.date}</td>
                          <td>
                            <span className={`cc-status-badge is-${pay.status.toLowerCase()}`}>
                              {pay.status}
                            </span>
                          </td>
                          <td>
                            {pay.status !== 'Paid' && (
                              <button
                                type="button"
                                className="cc-btn cc-btn-primary cc-btn-xs"
                                onClick={() => handleMarkPaymentPaid(pay.id)}
                              >
                                {t.admin.markPaid}
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  // ============================================================================
  // MAIN RENDER
  // ============================================================================

  return (
    <div className="cc-app">
      <Header
        t={t}
        lang={lang}
        onChangeLang={setLang}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        activePage={activePage}
        onNavigate={handleNavigate}
        favoritesCount={favorites.length}
        onOpenFavorites={() => setFavoritesOpen(true)}
        isAuthenticated={isAuthenticated}
        viewMode={viewMode}
        onToggleAdminMode={handleToggleAdminMode}
        onOpenLogin={() => setLoginModalOpen(true)}
        onLogout={handleLogout}
      />

      <main className="cc-main">
        {viewMode === 'admin' && isAuthenticated ? (
          renderAdminPanel()
        ) : (
          <>
            {activePage === 'home' && renderHomePage()}
            {activePage === 'courses' && renderCoursesPage()}
            {activePage === 'coinshop' && renderCoinshopPage()}
            {activePage === 'about' && renderAboutPage()}
            {activePage === 'contact' && renderContactPage()}
          </>
        )}
      </main>

      {viewMode === 'landing' && (
        <Footer
          t={t}
          onNavigate={handleNavigate}
          onShowToast={showToast}
          onOpenLogin={() => setLoginModalOpen(true)}
          isAuthenticated={isAuthenticated}
          onOpenAdmin={() => setViewMode('admin')}
        />
      )}

      {/* Favorites (Izbranniy) Slide-Over Drawer */}
      {favoritesOpen && (
        <div
          className="cc-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={t.favorites.title}
          onClick={() => setFavoritesOpen(false)}
        >
          <div className="cc-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="cc-drawer-head">
              <h2>
                {t.favorites.title} ({favorites.length})
              </h2>
              <button
                type="button"
                className="cc-icon-btn"
                onClick={() => setFavoritesOpen(false)}
                aria-label={t.modals.close}
              >
                ✕
              </button>
            </div>

            <div className="cc-drawer-body">
              {favorites.length === 0 ? (
                <div className="cc-empty-state">
                  <h3>{t.favorites.emptyTitle}</h3>
                  <p>{t.favorites.emptyDesc}</p>
                </div>
              ) : (
                <>
                  {favoriteCourses.length > 0 && (
                    <div className="cc-fav-section">
                      <h4>{t.favorites.coursesGroup}</h4>
                      {favoriteCourses.map((course) => (
                        <div key={course.id} className="cc-fav-row">
                          <div>
                            <strong>{course.title[lang] || course.title.uz}</strong>
                            <span>{formatCurrency(course.price)}</span>
                          </div>
                          <div className="cc-fav-row-actions">
                            <button
                              type="button"
                              className="cc-btn cc-btn-primary cc-btn-xs"
                              onClick={() => {
                                setFavoritesOpen(false);
                                setEnrollModalCourse(course);
                              }}
                            >
                              {t.card.enroll}
                            </button>
                            <button
                              type="button"
                              className="cc-btn cc-btn-ghost cc-btn-xs"
                              onClick={() => handleToggleFavorite(course.id)}
                            >
                              {t.favorites.remove}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {favoriteCoins.length > 0 && (
                    <div className="cc-fav-section">
                      <h4>{t.favorites.coinsGroup}</h4>
                      {favoriteCoins.map((item) => (
                        <div key={item.id} className="cc-fav-row">
                          <div>
                            <strong>{item.title[lang] || item.title.uz}</strong>
                            <span className="cc-coin-amount">
                              {item.coins} {t.card.coinsUnit}
                            </span>
                          </div>
                          <div className="cc-fav-row-actions">
                            <button
                              type="button"
                              className="cc-btn cc-btn-primary cc-btn-xs"
                              onClick={() => handleRedeemCoinItem(item)}
                            >
                              {t.card.redeem}
                            </button>
                            <button
                              type="button"
                              className="cc-btn cc-btn-ghost cc-btn-xs"
                              onClick={() => handleToggleFavorite(item.id)}
                            >
                              {t.favorites.remove}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>

            {favorites.length > 0 && (
              <div className="cc-drawer-foot">
                <button
                  type="button"
                  className="cc-btn cc-btn-outline cc-btn-full"
                  onClick={() => setFavorites([])}
                >
                  {t.favorites.clearAll}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Login Modal (salom / 0000) */}
      {loginModalOpen && (
        <div
          className="cc-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={t.auth.title}
          onClick={() => setLoginModalOpen(false)}
        >
          <div className="cc-modal cc-modal-sm" onClick={(e) => e.stopPropagation()}>
            <div className="cc-modal-head">
              <div>
                <h2>{t.auth.title}</h2>
                <p>{t.auth.subtitle}</p>
              </div>
              <button
                type="button"
                className="cc-icon-btn"
                onClick={() => setLoginModalOpen(false)}
                aria-label={t.modals.close}
              >
                ✕
              </button>
            </div>

            <form className="cc-modal-body" onSubmit={handleLoginSubmit}>
              <div className="cc-auth-hint">{t.auth.hint}</div>

              <div className="cc-form-group">
                <label htmlFor="auth-login">{t.auth.loginLabel}</label>
                <input
                  id="auth-login"
                  type="text"
                  required
                  value={loginForm.username}
                  onChange={(e) => setLoginForm({ ...loginForm, username: e.target.value })}
                  placeholder={t.auth.loginPlaceholder}
                />
              </div>

              <div className="cc-form-group">
                <label htmlFor="auth-pass">{t.auth.passwordLabel}</label>
                <input
                  id="auth-pass"
                  type="password"
                  required
                  value={loginForm.password}
                  onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                  placeholder={t.auth.passwordPlaceholder}
                />
              </div>

              {loginError && <p className="cc-error-text">{loginError}</p>}

              <button type="submit" className="cc-btn cc-btn-primary cc-btn-full">
                {t.auth.submit}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Inspect Course / Coinshop Item Modal */}
      {inspectModal && (
        <div
          className="cc-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setInspectModal(null)}
        >
          <div className="cc-modal" onClick={(e) => e.stopPropagation()}>
            <div className="cc-modal-head">
              <div>
                <span className="cc-code-tag">{inspectModal.item.code}</span>
                <h2>{inspectModal.item.title[lang] || inspectModal.item.title.uz}</h2>
              </div>
              <button
                type="button"
                className="cc-icon-btn"
                onClick={() => setInspectModal(null)}
                aria-label={t.modals.close}
              >
                ✕
              </button>
            </div>

            <div className="cc-modal-body">
              <p>{inspectModal.item.description[lang] || inspectModal.item.description.uz}</p>

              <div className="cc-modal-list-box">
                <h4>
                  {inspectModal.variant === 'course'
                    ? t.modals.syllabusTitle
                    : t.modals.specsTitle}
                </h4>
                <ul>
                  {(inspectModal.variant === 'course'
                    ? inspectModal.item.syllabus
                    : inspectModal.item.specs
                  )?.map((line, i) => (
                    <li key={i}>{line}</li>
                  ))}
                </ul>
              </div>

              <div className="cc-modal-foot-bar">
                <strong className="cc-modal-price">
                  {inspectModal.variant === 'course'
                    ? `${formatCurrency(inspectModal.item.price)} ${t.card.perMonth}`
                    : `${inspectModal.item.coins.toLocaleString()} ${t.card.coinsUnit}`}
                </strong>
                <button
                  type="button"
                  className="cc-btn cc-btn-primary"
                  onClick={() =>
                    handlePrimaryCardAction(inspectModal.item, inspectModal.variant)
                  }
                >
                  {inspectModal.variant === 'course' ? t.card.enroll : t.card.redeem}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Course Enrollment Modal */}
      {enrollModalCourse && (
        <div
          className="cc-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setEnrollModalCourse(null)}
        >
          <div className="cc-modal cc-modal-sm" onClick={(e) => e.stopPropagation()}>
            <div className="cc-modal-head">
              <div>
                <h2>{t.modals.enrollTitle}</h2>
                <p>{enrollModalCourse.title[lang] || enrollModalCourse.title.uz}</p>
              </div>
              <button
                type="button"
                className="cc-icon-btn"
                onClick={() => setEnrollModalCourse(null)}
                aria-label={t.modals.close}
              >
                ✕
              </button>
            </div>

            <form className="cc-modal-body" onSubmit={handleEnrollSubmit}>
              <div className="cc-form-group">
                <label htmlFor="enroll-name">{t.contactPage.nameLabel}</label>
                <input
                  id="enroll-name"
                  type="text"
                  required
                  value={enrollForm.name}
                  onChange={(e) => setEnrollForm({ ...enrollForm, name: e.target.value })}
                  placeholder={t.contactPage.namePlaceholder}
                />
              </div>

              <div className="cc-form-group">
                <label htmlFor="enroll-phone">{t.contactPage.phoneLabel}</label>
                <input
                  id="enroll-phone"
                  type="tel"
                  required
                  value={enrollForm.phone}
                  onChange={(e) => setEnrollForm({ ...enrollForm, phone: e.target.value })}
                  placeholder={t.contactPage.phonePlaceholder}
                />
              </div>

              <button type="submit" className="cc-btn cc-btn-primary cc-btn-full">
                {t.modals.enrollSubmit}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Admin Create Modals */}
      {adminModalType && (
        <div
          className="cc-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setAdminModalType(null)}
        >
          <div className="cc-modal cc-modal-sm" onClick={(e) => e.stopPropagation()}>
            <div className="cc-modal-head">
              <h2>
                {adminModalType === 'course' && t.admin.addCourse}
                {adminModalType === 'group' && t.admin.addGroup}
                {adminModalType === 'student' && t.admin.addStudent}
                {adminModalType === 'payment' && t.admin.addPayment}
              </h2>
              <button
                type="button"
                className="cc-icon-btn"
                onClick={() => setAdminModalType(null)}
                aria-label={t.modals.close}
              >
                ✕
              </button>
            </div>

            {adminModalType === 'course' && (
              <form className="cc-modal-body" onSubmit={handleAddCourse}>
                <div className="cc-form-group">
                  <label>{t.admin.cols.name}</label>
                  <input
                    type="text"
                    required
                    value={newCourseForm.title}
                    onChange={(e) => setNewCourseForm({ ...newCourseForm, title: e.target.value })}
                    placeholder="Masalan: Rust Systems Programming"
                  />
                </div>
                <div className="cc-form-row-2">
                  <div className="cc-form-group">
                    <label>Kod</label>
                    <input
                      type="text"
                      value={newCourseForm.code}
                      onChange={(e) => setNewCourseForm({ ...newCourseForm, code: e.target.value })}
                      placeholder="RS-101"
                    />
                  </div>
                  <div className="cc-form-group">
                    <label>{t.admin.cols.category}</label>
                    <select
                      value={newCourseForm.category}
                      onChange={(e) =>
                        setNewCourseForm({ ...newCourseForm, category: e.target.value })
                      }
                    >
                      <option value="Frontend">Frontend</option>
                      <option value="Backend">Backend</option>
                      <option value="Mobile">Mobile</option>
                      <option value="Design">Design</option>
                      <option value="Data & AI">Data & AI</option>
                    </select>
                  </div>
                </div>
                <div className="cc-form-row-2">
                  <div className="cc-form-group">
                    <label>{t.admin.cols.duration}</label>
                    <input
                      type="text"
                      value={newCourseForm.duration}
                      onChange={(e) =>
                        setNewCourseForm({ ...newCourseForm, duration: e.target.value })
                      }
                    />
                  </div>
                  <div className="cc-form-group">
                    <label>{t.admin.cols.price}</label>
                    <input
                      type="number"
                      value={newCourseForm.price}
                      onChange={(e) =>
                        setNewCourseForm({ ...newCourseForm, price: e.target.value })
                      }
                    />
                  </div>
                </div>
                <button type="submit" className="cc-btn cc-btn-primary cc-btn-full">
                  Saqlash
                </button>
              </form>
            )}

            {adminModalType === 'group' && (
              <form className="cc-modal-body" onSubmit={handleAddGroup}>
                <div className="cc-form-group">
                  <label>{t.admin.cols.group}</label>
                  <input
                    type="text"
                    required
                    value={newGroupForm.name}
                    onChange={(e) => setNewGroupForm({ ...newGroupForm, name: e.target.value })}
                    placeholder="FE-28 (Evening)"
                  />
                </div>
                <div className="cc-form-group">
                  <label>{t.admin.cols.schedule}</label>
                  <input
                    type="text"
                    value={newGroupForm.schedule}
                    onChange={(e) =>
                      setNewGroupForm({ ...newGroupForm, schedule: e.target.value })
                    }
                  />
                </div>
                <div className="cc-form-row-2">
                  <div className="cc-form-group">
                    <label>{t.admin.cols.room}</label>
                    <input
                      type="text"
                      value={newGroupForm.room}
                      onChange={(e) => setNewGroupForm({ ...newGroupForm, room: e.target.value })}
                    />
                  </div>
                  <div className="cc-form-group">
                    <label>{t.admin.cols.capacity}</label>
                    <input
                      type="number"
                      value={newGroupForm.capacity}
                      onChange={(e) =>
                        setNewGroupForm({ ...newGroupForm, capacity: e.target.value })
                      }
                    />
                  </div>
                </div>
                <button type="submit" className="cc-btn cc-btn-primary cc-btn-full">
                  Saqlash
                </button>
              </form>
            )}

            {adminModalType === 'student' && (
              <form className="cc-modal-body" onSubmit={handleAddStudent}>
                <div className="cc-form-group">
                  <label>{t.admin.cols.student}</label>
                  <input
                    type="text"
                    required
                    value={newStudentForm.name}
                    onChange={(e) =>
                      setNewStudentForm({ ...newStudentForm, name: e.target.value })
                    }
                    placeholder="Aziza Xolmurodova"
                  />
                </div>
                <div className="cc-form-group">
                  <label>{t.admin.cols.phone}</label>
                  <input
                    type="tel"
                    required
                    value={newStudentForm.phone}
                    onChange={(e) =>
                      setNewStudentForm({ ...newStudentForm, phone: e.target.value })
                    }
                  />
                </div>
                <div className="cc-form-row-2">
                  <div className="cc-form-group">
                    <label>{t.admin.cols.group}</label>
                    <select
                      value={newStudentForm.group}
                      onChange={(e) =>
                        setNewStudentForm({ ...newStudentForm, group: e.target.value })
                      }
                    >
                      {groups.map((g) => (
                        <option key={g.id} value={g.name}>
                          {g.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="cc-form-group">
                    <label>{t.admin.cols.coins}</label>
                    <input
                      type="number"
                      value={newStudentForm.coins}
                      onChange={(e) =>
                        setNewStudentForm({ ...newStudentForm, coins: e.target.value })
                      }
                    />
                  </div>
                </div>
                <button type="submit" className="cc-btn cc-btn-primary cc-btn-full">
                  Saqlash
                </button>
              </form>
            )}

            {adminModalType === 'payment' && (
              <form className="cc-modal-body" onSubmit={handleAddPayment}>
                <div className="cc-form-group">
                  <label>{t.admin.cols.student}</label>
                  <input
                    type="text"
                    required
                    value={newPaymentForm.student}
                    onChange={(e) =>
                      setNewPaymentForm({ ...newPaymentForm, student: e.target.value })
                    }
                  />
                </div>
                <div className="cc-form-row-2">
                  <div className="cc-form-group">
                    <label>{t.admin.cols.amount}</label>
                    <input
                      type="number"
                      required
                      value={newPaymentForm.amount}
                      onChange={(e) =>
                        setNewPaymentForm({ ...newPaymentForm, amount: e.target.value })
                      }
                    />
                  </div>
                  <div className="cc-form-group">
                    <label>{t.admin.cols.method}</label>
                    <select
                      value={newPaymentForm.method}
                      onChange={(e) =>
                        setNewPaymentForm({ ...newPaymentForm, method: e.target.value })
                      }
                    >
                      <option value="Payme">Payme</option>
                      <option value="Click">Click</option>
                      <option value="Uzcard / Humo">Uzcard / Humo</option>
                      <option value="Naqd / Cash">Naqd / Cash</option>
                    </select>
                  </div>
                </div>
                <button type="submit" className="cc-btn cc-btn-primary cc-btn-full">
                  Saqlash
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toastMessage && (
        <div className="cc-toast" role="status" aria-live="polite">
          <span>{toastMessage}</span>
          <button type="button" onClick={() => setToastMessage('')} aria-label="Dismiss">
            ✕
          </button>
        </div>
      )}
    </div>
  );
}
