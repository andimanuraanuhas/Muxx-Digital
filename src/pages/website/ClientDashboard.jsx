import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, ArrowRight, BadgeCheck, Building2, CalendarDays, Camera, ChevronDown,
  CheckCircle2, Clock3, Download, Eye, LayoutDashboard, ListChecks, LogOut,
  MapPin, MessageCircle, PackageCheck, Pencil, Plus, Search, ShoppingBag, Compass,
  Phone, Store, Upload, UserRound, X, Zap
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { uploadPrivateFile } from '../../services/supabaseStorage';
import ClientChat from '../../components/website/ClientChat';
import {
  BANK_DETAILS,
  getInitialCachedPackages,
  getInitialCachedServices,
  subscribeToIndividualServices,
  subscribeToCustomerPackageOrders,
  subscribeToPackages,
} from '../../services/packagesService';
import { uploadOrderSlip } from '../../services/orderSlipsService';
import {
  approveOrderPreview,
  getOrderFileBlob,
  requestOrderRevision,
  submitOrderAdvanceSlip,
  submitOrderBalanceSlip,
} from '../../services/orderWorkflowService';
import './ClientDashboard.css';

const ORDER_FILTERS = [
  { id: 'all', label: 'All orders' },
  { id: 'in-progress', label: 'Awaiting review' },
  { id: 'verified', label: 'Verified' },
  { id: 'rejected', label: 'Needs attention' },
];

const MAX_SOCIAL_LINKS = 8;
const SRI_LANKAN_PROVINCES = [
  'Central Province',
  'Eastern Province',
  'North Central Province',
  'Northern Province',
  'North Western Province',
  'Sabaragamuwa Province',
  'Southern Province',
  'Uva Province',
  'Western Province',
];
const COUNTRY_CODES = `
  AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ
  CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR
  GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM
  JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP
  MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY
  QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN
  TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW
`.trim().split(/\s+/);
const COUNTRY_DISPLAY_NAMES = new Intl.DisplayNames(['en'], { type: 'region' });
const COUNTRY_OPTIONS = COUNTRY_CODES
  .map((code) => {
    const name = COUNTRY_DISPLAY_NAMES.of(code);
    return { value: name, label: name };
  })
  .sort((first, second) => first.label.localeCompare(second.label));
const SRI_LANKAN_PROVINCE_OPTIONS = [
  ...SRI_LANKAN_PROVINCES.map((province) => ({ value: province, label: province })),
  { value: 'other', label: 'Other / enter manually' },
];
const SOCIAL_PLATFORMS = [
  { value: 'instagram', label: 'Instagram' },
  { value: 'facebook', label: 'Facebook' },
  { value: 'tiktok', label: 'TikTok' },
  { value: 'youtube', label: 'YouTube' },
  { value: 'linkedin', label: 'LinkedIn' },
  { value: 'x', label: 'X' },
  { value: 'pinterest', label: 'Pinterest' },
  { value: 'other', label: 'Other' },
];

const ONBOARDING_STEPS = [
  {
    title: 'Your Muxx workspace is ready',
    description: 'This is your home for services, project orders, and updates from our team.',
  },
  {
    title: 'Add a few profile details',
    description: 'Add your WhatsApp number, address, profile photo, or brand details. You can complete these later from the profile checklist.',
  },
  {
    title: 'Choose a service',
    description: 'Compare services and packages, then choose one to start a request. Contact the team first if you would like to discuss the work.',
  },
  {
    title: 'Place an order and follow it',
    description: 'Choose one service, add your project details, and submit the 50% advance receipt. Follow the watermarked preview, revisions, and final payment under My orders.',
  },
];

function isValidPhoneNumber(value) {
  const phone = value.trim();
  const digits = phone.replace(/\D/g, '');
  return /^\+?[\d\s().-]+$/.test(phone) && digits.length >= 7 && digits.length <= 15;
}

function isValidSocialUrl(value) {
  try {
    const url = new URL(value);
    return ['http:', 'https:'].includes(url.protocol);
  } catch {
    return false;
  }
}

function formatOrderDate(value) {
  const date = value?.toDate ? value.toDate() : new Date(value);
  return Number.isNaN(date.getTime())
    ? 'Recently placed'
    : date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

function getStatusKey(status) {
  const normalized = (status || '').toLowerCase();
  if (normalized === 'verified' || normalized === 'completed') return 'verified';
  if (normalized.includes('reject')) return 'rejected';
  return 'pending';
}

function getStatusLabel(status) {
  if (status === 'Verified') return 'Payment verified';
  if (status === 'Rejected') return 'Action required';
  return status || 'Awaiting verification';
}

function getOrderDescription(order) {
  if (order.items?.length) {
    return order.items
      .map((item) => `${item.name}${item.quantity > 1 ? ` ×${item.quantity}` : ''}`)
      .join(', ');
  }
  return order.planId || 'Custom service';
}

function getCustomerAddressFields(profile, includeLegacyAddress = false) {
  const legacyAddress = includeLegacyAddress && typeof profile?.address === 'string'
    ? profile.address
    : '';
  return {
    addressLine1: profile?.addressLine1 || legacyAddress,
    addressLine2: profile?.addressLine2 || '',
    city: profile?.city || '',
    region: profile?.region || '',
    postalCode: profile?.postalCode || '',
    country: profile?.country || '',
  };
}

function hasCustomerAddress(profile) {
  if (typeof profile?.address === 'string' && profile.address.trim()) return true;
  return Boolean(profile?.addressLine1?.trim() && profile?.city?.trim() && profile?.country?.trim());
}

function formatCustomerAddress(profile) {
  const address = getCustomerAddressFields(profile, true);
  const cityRegionPostal = [address.city, address.region, address.postalCode].filter(Boolean).join(', ');
  return [address.addressLine1, address.addressLine2, cityRegionPostal, address.country]
    .filter(Boolean)
    .join('\n') || 'Not added yet';
}

function ProfileDropdown({
  id,
  labelId,
  value,
  options,
  placeholder,
  searchPlaceholder = 'Search options...',
  searchable = false,
  onChange,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const dropdownRef = useRef(null);
  const triggerRef = useRef(null);
  const searchRef = useRef(null);
  const optionRefs = useRef([]);
  const listboxId = `${id}-options`;
  const filteredOptions = options.filter((option) => (
    option.label.toLowerCase().includes(search.trim().toLowerCase())
  ));
  const selectedOption = options.find((option) => option.value === value);

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleOutsidePointer = (event) => {
      if (!dropdownRef.current?.contains(event.target)) {
        setIsOpen(false);
        setSearch('');
      }
    };
    document.addEventListener('pointerdown', handleOutsidePointer);
    return () => document.removeEventListener('pointerdown', handleOutsidePointer);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    if (searchable) searchRef.current?.focus();
    else optionRefs.current[0]?.focus();
  }, [isOpen, searchable]);

  const closeDropdown = (restoreFocus = false) => {
    setIsOpen(false);
    setSearch('');
    if (restoreFocus) triggerRef.current?.focus();
  };

  const selectOption = (option) => {
    onChange(option.value);
    closeDropdown(true);
  };

  const handleTriggerKeyDown = (event) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (!isOpen) setIsOpen(true);
    } else if (event.key === 'Escape' && isOpen) {
      event.preventDefault();
      closeDropdown();
    }
  };

  const handleOptionKeyDown = (event, index) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const direction = event.key === 'ArrowDown' ? 1 : -1;
      const nextIndex = (index + direction + filteredOptions.length) % filteredOptions.length;
      optionRefs.current[nextIndex]?.focus();
    } else if (event.key === 'Escape') {
      event.preventDefault();
      closeDropdown(true);
    }
  };

  return (
    <div
      className={`client-profile-dropdown${isOpen ? ' is-open' : ''}`}
      ref={dropdownRef}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setIsOpen(false);
          setSearch('');
        }
      }}
    >
      <button
        id={id}
        ref={triggerRef}
        type="button"
        className={`input-field client-profile-dropdown-trigger${selectedOption ? '' : ' is-placeholder'}`}
        aria-labelledby={labelId}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={listboxId}
        onClick={() => setIsOpen((current) => !current)}
        onKeyDown={handleTriggerKeyDown}
      >
        <span>{selectedOption?.label || placeholder}</span>
        <ChevronDown size={16} aria-hidden="true" />
      </button>
      {isOpen && (
        <div className="client-profile-dropdown-menu">
          {searchable && (
            <input
              ref={searchRef}
              className="client-profile-dropdown-search"
              type="search"
              autoComplete="off"
              aria-label={searchPlaceholder.replace('...', '')}
              placeholder={searchPlaceholder}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'ArrowDown' && filteredOptions.length) {
                  event.preventDefault();
                  optionRefs.current[0]?.focus();
                } else if (event.key === 'Escape') {
                  event.preventDefault();
                  closeDropdown(true);
                } else if (event.key === 'Enter' && filteredOptions.length) {
                  event.preventDefault();
                  selectOption(filteredOptions[0]);
                }
              }}
            />
          )}
          <div className="client-profile-dropdown-options" id={listboxId} role="listbox" aria-labelledby={labelId}>
            {filteredOptions.length ? filteredOptions.map((option, index) => (
              <button
                key={option.value}
                ref={(element) => { optionRefs.current[index] = element; }}
                type="button"
                role="option"
                tabIndex={-1}
                aria-selected={value === option.value}
                className={`client-profile-dropdown-option${value === option.value ? ' is-selected' : ''}`}
                onClick={() => selectOption(option)}
                onKeyDown={(event) => handleOptionKeyDown(event, index)}
              >
                {option.label}
              </button>
            )) : (
              <p className="client-profile-dropdown-empty">No matches found</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function ClientDashboard() {
  const { user, userProfile, logout, updateCustomerProfile } = useAuth();
  const [installPrompt, setInstallPrompt] = useState(null);

  useEffect(() => {
    const handleInstallPrompt = (event) => {
      event.preventDefault();
      setInstallPrompt(event);
    };
    window.addEventListener('beforeinstallprompt', handleInstallPrompt);
    return () => window.removeEventListener('beforeinstallprompt', handleInstallPrompt);
  }, []);

  const handleInstallClientApp = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    await installPrompt.userChoice;
    setInstallPrompt(null);
  };
  const { startOrder } = useCart();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [activeTab, setActiveTab] = useState('overview');
  const [orderFilter, setOrderFilter] = useState('all');
  const [orderSearch, setOrderSearch] = useState('');
  const [serviceSearch, setServiceSearch] = useState('');
  const [catalogFilter, setCatalogFilter] = useState('all');
  const [selectedOrderId, setSelectedOrderId] = useState('');
  const selectedOrder = orders.find((order) => order.id === selectedOrderId) || null;
  const [previewState, setPreviewState] = useState({ path: '', url: '', error: '' });
  const previewPath = selectedOrder?.advancePaymentStatus === 'Verified'
    ? selectedOrder.previewPath
    : '';
  const orderPreviewUrl = previewState.path === previewPath ? previewState.url : '';
  const orderPreviewError = previewState.path === previewPath ? previewState.error : '';
  const [revisionDraft, setRevisionDraft] = useState('');
  const [balanceSlipFile, setBalanceSlipFile] = useState(null);
  const [balanceSlipPreview, setBalanceSlipPreview] = useState('');
  const [advanceSlipFile, setAdvanceSlipFile] = useState(null);
  const [advanceSlipPreview, setAdvanceSlipPreview] = useState('');
  const [orderActionError, setOrderActionError] = useState('');
  const [orderActionMessage, setOrderActionMessage] = useState('');
  const [isOrderActionBusy, setIsOrderActionBusy] = useState(false);
  const [packages, setPackages] = useState(getInitialCachedPackages);
  const [services, setServices] = useState(getInitialCachedServices);
  const [isProfileEditorOpen, setIsProfileEditorOpen] = useState(false);
  const [profileEditorTaskId, setProfileEditorTaskId] = useState(null);
  const [profileDraft, setProfileDraft] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    region: '',
    regionIsCustom: false,
    postalCode: '',
    country: '',
    businessName: '',
    website: '',
    socialLinks: [],
  });
  const [profilePhotoFile, setProfilePhotoFile] = useState(null);
  const [profilePhotoPreview, setProfilePhotoPreview] = useState('');
  const [profileError, setProfileError] = useState('');
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profileSaveStatus, setProfileSaveStatus] = useState(null);
  const [tourStep, setTourStep] = useState(0);
  const [tourError, setTourError] = useState('');
  const [isSavingTour, setIsSavingTour] = useState(false);
  const profilePhotoPreviewUrl = useRef(null);
  const profileSaveSequence = useRef(0);
  const profileSaveStatusTimeout = useRef(null);

  useEffect(() => () => {
    if (profilePhotoPreviewUrl.current) URL.revokeObjectURL(profilePhotoPreviewUrl.current);
    if (profileSaveStatusTimeout.current) window.clearTimeout(profileSaveStatusTimeout.current);
  }, []);

  useEffect(() => {
    const unsubscribe = subscribeToCustomerPackageOrders(
      user.uid,
      (customerOrders) => {
        setOrders(customerOrders);
        setLoadingOrders(false);
        setLoadError('');
      },
      (error) => {
        console.error('Failed to load customer orders:', error);
        setLoadError('Your orders could not be loaded. Check your connection and try again.');
        setLoadingOrders(false);
      }
    );

    return () => unsubscribe();
  }, [user.uid, reloadKey]);

  useEffect(() => {
    let active = true;
    let objectUrl = '';

    if (!previewPath) return undefined;
    getOrderFileBlob(previewPath, 'image/png', 10 * 1024 * 1024)
      .then((blob) => {
        if (!active) return;
        objectUrl = URL.createObjectURL(blob);
        setPreviewState({ path: previewPath, url: objectUrl, error: '' });
      })
      .catch((error) => {
        console.error('Could not load the watermarked order preview:', error);
        if (active) {
          setPreviewState({
            path: previewPath,
            url: '',
            error: 'The watermarked preview could not be loaded. Please try again later.',
          });
        }
      });

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [previewPath]);

  useEffect(() => {
    const unsubscribePackages = subscribeToPackages((updatedPackages) => {
      setPackages(updatedPackages);
    });
    const unsubscribeServices = subscribeToIndividualServices((updatedServices) => {
      setServices(updatedServices);
    });

    return () => {
      unsubscribePackages?.();
      unsubscribeServices?.();
    };
  }, []);

  const catalog = useMemo(() => [
    ...services.map((service) => ({ ...service, catalogType: 'service' })),
    ...packages.map((pkg) => ({ ...pkg, catalogType: 'package' })),
  ], [packages, services]);

  const filteredCatalog = useMemo(() => {
    const search = serviceSearch.trim().toLowerCase();
    return catalog.filter((item) => {
      if (catalogFilter !== 'all' && item.catalogType !== catalogFilter) return false;
      return !search
        || item.name?.toLowerCase().includes(search)
        || item.category?.toLowerCase().includes(search)
        || item.description?.toLowerCase().includes(search);
    });
  }, [catalog, catalogFilter, serviceSearch]);

  const filteredOrders = useMemo(() => {
    const search = orderSearch.trim().toLowerCase();
    return orders.filter((order) => {
      const status = getStatusKey(order.status);
      if (orderFilter === 'in-progress' && status !== 'pending') return false;
      if (orderFilter === 'verified' && status !== 'verified') return false;
      if (orderFilter === 'rejected' && status !== 'rejected') return false;
      return !search
        || order.packageName?.toLowerCase().includes(search)
        || order.id?.toLowerCase().includes(search)
        || getOrderDescription(order).toLowerCase().includes(search);
    });
  }, [orderFilter, orderSearch, orders]);

  const pendingCount = orders.filter((order) => getStatusKey(order.status) === 'pending').length;
  const verifiedCount = orders.filter((order) => getStatusKey(order.status) === 'verified').length;
  const name = userProfile?.name || user?.displayName || 'there';
  const supportPhone = BANK_DETAILS.contactPhone.replace(/\D/g, '').replace(/^0/, '94');
  const supportLink = `https://wa.me/${supportPhone}?text=${encodeURIComponent('Hi MUXX Digital, I need help with my order.')}`;
  const profileTasks = [
    {
      id: 'phone',
      title: 'Add a WhatsApp number',
      editTitle: 'Edit your WhatsApp number',
      description: 'Needed for order updates and checkout.',
      complete: Boolean(userProfile?.phone),
      icon: Phone,
    },
    {
      id: 'address',
      title: 'Add your address',
      editTitle: 'Edit your address',
      description: 'Add your street, city, and country as separate address details.',
      complete: hasCustomerAddress(userProfile),
      icon: MapPin,
    },
    {
      id: 'photo',
      title: 'Add a profile photo',
      editTitle: 'Edit your profile photo',
      description: 'Personalize your client workspace.',
      complete: Boolean(userProfile?.profilePhotoUrl),
      icon: Camera,
    },
    {
      id: 'brand',
      title: 'Add your brand details',
      editTitle: 'Edit your brand details',
      description: 'Add your brand name, website, and social links.',
      complete: Boolean(userProfile?.businessName),
      icon: Building2,
    },
  ];
  const completedProfileTasks = profileTasks.filter((task) => task.complete).length;
  const remainingProfileTasks = profileTasks.filter((task) => !task.complete);
  const selectedProfileTask = profileTasks.find((task) => task.id === profileEditorTaskId);
  const ProfileEditorIcon = selectedProfileTask?.icon || UserRound;
  const profileEditorTitle = selectedProfileTask
    ? selectedProfileTask.complete ? selectedProfileTask.editTitle : selectedProfileTask.title
    : 'Edit your profile';

  const handleLogout = async () => {
    const result = await logout();
    if (result.success) navigate('/account', { replace: true });
    else setLoadError('We could not sign you out. Please try again.');
  };

  const retryLoadingOrders = () => {
    setLoadingOrders(true);
    setLoadError('');
    setReloadKey((key) => key + 1);
  };

  const handleApproveOrderPreview = async () => {
    if (!selectedOrder || !window.confirm('Approve this watermarked preview and continue to the remaining balance?')) return;
    setIsOrderActionBusy(true);
    setOrderActionError('');
    setOrderActionMessage('');
    try {
      await approveOrderPreview(selectedOrder.id);
      setOrderActionMessage('Preview approved. You can now submit the remaining balance receipt.');
    } catch (error) {
      setOrderActionError(error.message || 'The preview could not be approved. Please try again.');
    } finally {
      setIsOrderActionBusy(false);
    }
  };

  const handleRequestOrderRevision = async (event) => {
    event.preventDefault();
    if (!selectedOrder) return;
    setIsOrderActionBusy(true);
    setOrderActionError('');
    setOrderActionMessage('');
    try {
      await requestOrderRevision(selectedOrder.id, revisionDraft);
      setRevisionDraft('');
      setOrderActionMessage('Your revision request was sent to the design team.');
    } catch (error) {
      setOrderActionError(error.message || 'Your revision request could not be sent.');
    } finally {
      setIsOrderActionBusy(false);
    }
  };

  const handleBalanceSlipChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/') || file.size > 5 * 1024 * 1024) {
      setOrderActionError('Choose a JPG or PNG payment receipt smaller than 5MB.');
      return;
    }

    setBalanceSlipFile(file);
    setOrderActionError('');
    const reader = new FileReader();
    reader.onloadend = () => setBalanceSlipPreview(reader.result);
    reader.readAsDataURL(file);
  };

  const handleAdvanceSlipChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/') || file.size > 5 * 1024 * 1024) {
      setOrderActionError('Choose a JPG or PNG payment receipt smaller than 5MB.');
      return;
    }

    setAdvanceSlipFile(file);
    setOrderActionError('');
    const reader = new FileReader();
    reader.onloadend = () => setAdvanceSlipPreview(reader.result);
    reader.readAsDataURL(file);
  };

  const handleSubmitAdvanceSlip = async (event) => {
    event.preventDefault();
    if (!selectedOrder || !advanceSlipFile) {
      setOrderActionError('Choose your advance payment receipt before submitting.');
      return;
    }

    setIsOrderActionBusy(true);
    setOrderActionError('');
    setOrderActionMessage('');
    try {
      const slipUrl = await uploadOrderSlip(advanceSlipFile, user.uid);
      await submitOrderAdvanceSlip(selectedOrder.id, slipUrl);
      setAdvanceSlipFile(null);
      setAdvanceSlipPreview('');
      setOrderActionMessage('Updated advance receipt submitted for admin verification.');
    } catch (error) {
      setOrderActionError(error.message || 'Your advance receipt could not be submitted.');
    } finally {
      setIsOrderActionBusy(false);
    }
  };

  const handleSubmitBalanceSlip = async (event) => {
    event.preventDefault();
    if (!selectedOrder || !balanceSlipFile) {
      setOrderActionError('Choose your balance payment receipt before submitting.');
      return;
    }

    setIsOrderActionBusy(true);
    setOrderActionError('');
    setOrderActionMessage('');
    try {
      const slipUrl = await uploadOrderSlip(balanceSlipFile, user.uid);
      await submitOrderBalanceSlip(selectedOrder.id, slipUrl);
      setBalanceSlipFile(null);
      setBalanceSlipPreview('');
      setOrderActionMessage('Balance receipt submitted. It will be reviewed by an admin.');
    } catch (error) {
      setOrderActionError(error.message || 'Your balance receipt could not be submitted.');
    } finally {
      setIsOrderActionBusy(false);
    }
  };

  const handleDownloadOriginal = async () => {
    if (!selectedOrder?.originalPath) return;
    setIsOrderActionBusy(true);
    setOrderActionError('');
    try {
      const blob = await getOrderFileBlob(
        selectedOrder.originalPath,
        selectedOrder.originalContentType,
      );
      const downloadUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = selectedOrder.originalFileName || `muxx-order-${selectedOrder.id}`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
    } catch (error) {
      setOrderActionError(error.message || 'The original file is not available yet.');
    } finally {
      setIsOrderActionBusy(false);
    }
  };

  const handleStartOrder = (item) => {
    startOrder(item);
  };

  const openOrderDetails = (order) => {
    setSelectedOrderId(order.id);
    setRevisionDraft('');
    setBalanceSlipFile(null);
    setBalanceSlipPreview('');
    setAdvanceSlipFile(null);
    setAdvanceSlipPreview('');
    setOrderActionError('');
    setOrderActionMessage('');
  };

  const openServices = () => {
    setActiveTab('services');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openProfileEditor = (taskId = null) => {
    if (profilePhotoPreviewUrl.current) {
      URL.revokeObjectURL(profilePhotoPreviewUrl.current);
      profilePhotoPreviewUrl.current = null;
    }

    setProfileEditorTaskId(taskId);
    const savedNameParts = (userProfile?.name || user?.displayName || '').trim().split(/\s+/);
    const savedAddress = getCustomerAddressFields(userProfile, true);
    setProfileDraft({
      firstName: userProfile?.firstName || savedNameParts[0] || '',
      lastName: userProfile?.lastName || savedNameParts.slice(1).join(' '),
      phone: userProfile?.phone || '',
      ...savedAddress,
      regionIsCustom: Boolean(
        savedAddress.region
        && (userProfile?.country !== 'Sri Lanka' || !SRI_LANKAN_PROVINCES.includes(savedAddress.region)),
      ),
      businessName: userProfile?.businessName || '',
      website: userProfile?.website || '',
      socialLinks: Array.isArray(userProfile?.socialLinks)
        ? userProfile.socialLinks
          .filter((link) => link && typeof link.platform === 'string' && typeof link.url === 'string')
          .map(({ platform, url }) => ({ platform, url }))
        : [],
    });
    setProfilePhotoFile(null);
    setProfilePhotoPreview(userProfile?.profilePhotoUrl || '');
    setProfileError('');
    setIsProfileEditorOpen(true);
  };

  const closeProfileEditor = () => {
    if (profilePhotoPreviewUrl.current) {
      URL.revokeObjectURL(profilePhotoPreviewUrl.current);
      profilePhotoPreviewUrl.current = null;
    }
    setProfilePhotoFile(null);
    setProfilePhotoPreview('');
    setProfileEditorTaskId(null);
    setIsProfileEditorOpen(false);
  };

  const handleProfilePhotoChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setProfileError('Choose a JPG, PNG, or WebP image.');
      event.target.value = '';
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setProfileError('Choose an image smaller than 5 MB.');
      event.target.value = '';
      return;
    }

    if (profilePhotoPreviewUrl.current) URL.revokeObjectURL(profilePhotoPreviewUrl.current);
    profilePhotoPreviewUrl.current = URL.createObjectURL(file);
    setProfilePhotoFile(file);
    setProfilePhotoPreview(profilePhotoPreviewUrl.current);
    setProfileError('');
  };

  const addSocialLink = () => {
    setProfileDraft((current) => (
      current.socialLinks.length >= MAX_SOCIAL_LINKS
        ? current
        : {
          ...current,
          socialLinks: [...current.socialLinks, { platform: SOCIAL_PLATFORMS[0].value, url: '' }],
        }
    ));
  };

  const updateSocialLink = (index, field, value) => {
    setProfileDraft((current) => ({
      ...current,
      socialLinks: current.socialLinks.map((link, linkIndex) => (
        linkIndex === index ? { ...link, [field]: value } : link
      )),
    }));
  };

  const removeSocialLink = (index) => {
    setProfileDraft((current) => ({
      ...current,
      socialLinks: current.socialLinks.filter((_, linkIndex) => linkIndex !== index),
    }));
  };

  const handleSaveProfile = async (event) => {
    event.preventDefault();
    setProfileError('');
    if (isSavingProfile) return;

    const firstName = profileDraft.firstName.trim();
    const lastName = profileDraft.lastName.trim();
    const phone = profileDraft.phone.trim();
    const addressFields = {
      addressLine1: profileDraft.addressLine1.trim(),
      addressLine2: profileDraft.addressLine2.trim(),
      city: profileDraft.city.trim(),
      region: profileDraft.region.trim(),
      postalCode: profileDraft.postalCode.trim(),
      country: profileDraft.country.trim(),
    };
    const profileUpdates = {};
    const shouldUpdateBrandDetails = profileEditorTaskId === null || profileEditorTaskId === 'brand';
    const socialLinks = profileDraft.socialLinks
      .map(({ platform, url }) => ({ platform: platform.trim(), url: url.trim() }))
      .filter((link) => link.url);

    if (shouldUpdateBrandDetails && socialLinks.length > MAX_SOCIAL_LINKS) {
      setProfileError(`Add no more than ${MAX_SOCIAL_LINKS} social links.`);
      return;
    }
    if (shouldUpdateBrandDetails && socialLinks.some((link) => (
      !SOCIAL_PLATFORMS.some((platform) => platform.value === link.platform)
      || link.url.length > 2048
      || !isValidSocialUrl(link.url)
    ))) {
      setProfileError('Enter a valid website URL for each social link, or remove the incomplete link.');
      return;
    }

    if (profileEditorTaskId === null) {
      if (!firstName || firstName.length > 50 || !lastName || lastName.length > 50) {
        setProfileError('Enter your first and last name, up to 50 characters each.');
        return;
      }
      if (phone && !isValidPhoneNumber(phone)) {
        setProfileError('Enter a valid WhatsApp number with 7 to 15 digits.');
        return;
      }

      Object.assign(profileUpdates, {
        firstName,
        lastName,
        name: `${firstName} ${lastName}`,
        ...addressFields,
        businessName: profileDraft.businessName.trim(),
        website: profileDraft.website.trim(),
        socialLinks,
      });
      if (phone) profileUpdates.phone = phone;
    } else if (profileEditorTaskId === 'phone') {
      if (!isValidPhoneNumber(phone)) {
        setProfileError('Enter a valid WhatsApp number with 7 to 15 digits.');
        return;
      }
      profileUpdates.phone = phone;
    } else if (profileEditorTaskId === 'address') {
      if (!addressFields.addressLine1 || !addressFields.city || !addressFields.country) {
        setProfileError('Add address line 1, city or town, and country to continue.');
        return;
      }
      Object.assign(profileUpdates, addressFields);
    } else if (profileEditorTaskId === 'brand') {
      const businessName = profileDraft.businessName.trim();
      if (!businessName) {
        setProfileError('Enter your business or brand name.');
        return;
      }
      profileUpdates.businessName = businessName;
      profileUpdates.website = profileDraft.website.trim();
      profileUpdates.socialLinks = socialLinks;
    } else if (profileEditorTaskId === 'photo' && !profilePhotoFile) {
      setProfileError('Choose a profile photo before saving.');
      return;
    }

    setIsSavingProfile(true);
    const saveId = ++profileSaveSequence.current;
    let profileEditorClosed = false;
    let isSavingInModal = true;
    try {
      if (profileEditorTaskId === null || profileEditorTaskId === 'photo') {
        let profilePhotoUrl = userProfile?.profilePhotoPath || '';
        if (profilePhotoFile) {
          profilePhotoUrl = await uploadPrivateFile(
            `profiles/${user.uid}/avatar`,
            profilePhotoFile,
            { upsert: true },
          );
        }
        profileUpdates.profilePhotoUrl = profilePhotoUrl;
      }

      const savePromise = updateCustomerProfile(profileUpdates);
      setProfileSaveStatus({ id: saveId, type: 'pending', message: 'Saving your profile details in the background...' });
      if (profileSaveStatusTimeout.current) window.clearTimeout(profileSaveStatusTimeout.current);
      closeProfileEditor();
      profileEditorClosed = true;
      setIsSavingProfile(false);
      isSavingInModal = false;

      const result = await savePromise;
      if (!result.success) {
        setProfileSaveStatus({
          id: saveId,
          type: 'error',
          message: result.error || 'We could not save your profile. Please try again.',
        });
        return;
      }

      if (profileSaveSequence.current === saveId) {
        setProfileSaveStatus({ id: saveId, type: 'success', message: 'Your profile details are saved.' });
        profileSaveStatusTimeout.current = window.setTimeout(() => {
          setProfileSaveStatus((current) => (current?.id === saveId ? null : current));
        }, 2600);
      }
    } catch (error) {
      console.error('Failed to save customer profile:', error);
      const message = 'We could not save your profile. Please try again.';
      if (profileEditorClosed) {
        setProfileSaveStatus({ id: saveId, type: 'error', message });
      } else {
        setProfileError(message);
      }
    } finally {
      if (isSavingInModal) setIsSavingProfile(false);
    }
  };

  const finishOnboardingTour = async (browseServices) => {
    setTourError('');
    setIsSavingTour(true);
    const result = await updateCustomerProfile({ onboardingCompleted: true });
    setIsSavingTour(false);
    if (!result.success) {
      setTourError(result.error || 'We could not save your tour progress. Please try again.');
      return;
    }
    if (browseServices) openServices();
  };

  const handleTourNext = () => {
    if (tourStep === ONBOARDING_STEPS.length - 1) {
      finishOnboardingTour(true);
      return;
    }
    setTourStep((currentStep) => currentStep + 1);
  };

  const visibleOrders = activeTab === 'overview' ? orders.slice(0, 3) : filteredOrders;

  return (
    <div className="client-dashboard-page">
      <div className="container client-dashboard-container">
        <section className="client-dashboard-hero">
          <div className="client-hero-copy">
            <span className="client-portal-label"><LayoutDashboard size={14} /> Your Muxx workspace</span>
            <h1>Good to see you, <span>{name.split(' ')[0]}</span></h1>
            <p>Order creative services, follow progress, and keep everything for your projects in one place.</p>
            <div className="client-hero-actions">
              <button type="button" className="btn btn-primary" onClick={openServices}>
                <Plus size={17} /> Start a new order
              </button>
              <a href={supportLink} className="client-support-link client-support-link-urgent" target="_blank" rel="noreferrer">
                <Zap size={15} /> Urgent WhatsApp
              </a>
            </div>
          </div>
        </section>

        <nav className="client-dashboard-tabs" aria-label="Client dashboard sections">
          <button type="button" className={activeTab === 'overview' ? 'active' : ''} onClick={() => setActiveTab('overview')}>
            <LayoutDashboard size={17} /> Overview
          </button>
          <button type="button" className={activeTab === 'orders' ? 'active' : ''} onClick={() => setActiveTab('orders')}>
            <ListChecks size={17} /> My orders <span>{orders.length}</span>
          </button>
          <button type="button" className={activeTab === 'services' ? 'active' : ''} onClick={() => setActiveTab('services')}>
            <Store size={17} /> Services
          </button>
          <button type="button" className={activeTab === 'chat' ? 'active' : ''} onClick={() => setActiveTab('chat')}>
            <MessageCircle size={17} /> Team chat
          </button>
          <button type="button" className={activeTab === 'profile' ? 'active' : ''} onClick={() => setActiveTab('profile')}>
            <UserRound size={17} /> Profile
          </button>
        </nav>

        {profileSaveStatus && (
          <div
            className={`client-profile-save-status is-${profileSaveStatus.type}`}
            role={profileSaveStatus.type === 'error' ? 'alert' : 'status'}
            aria-live="polite"
          >
            {profileSaveStatus.type === 'success' ? (
              <CheckCircle2 size={17} />
            ) : profileSaveStatus.type === 'pending' ? (
              <Clock3 size={17} />
            ) : (
              <X size={17} />
            )}
            <span>{profileSaveStatus.message}</span>
            {profileSaveStatus.type === 'error' && (
              <button type="button" onClick={() => setProfileSaveStatus(null)} aria-label="Dismiss save error">
                <X size={15} />
              </button>
            )}
          </div>
        )}

        {loadError && (
          <div className="client-dashboard-error" role="alert">
            <span>{loadError}</span>
            <button type="button" onClick={retryLoadingOrders}>Try again</button>
          </div>
        )}

        {activeTab === 'profile' && (
          <section className="client-profile-page-view" aria-labelledby="client-profile-page-title">
            <header className="client-profile-page-header">
              <div>
                <span className="client-section-eyebrow">Account overview</span>
                <h2 id="client-profile-page-title">Your profile</h2>
                <p>Manage your personal and business details for a smoother project experience.</p>
              </div>
              <button
                type="button"
                className="client-profile-header-edit"
                onClick={() => openProfileEditor()}
                aria-label="Edit profile"
                title="Edit profile"
              >
                <Pencil size={16} />
              </button>
            </header>

            <div className="client-profile-page-grid">
              <section className="client-profile-details-card" aria-label="Profile details">
                <div className="client-profile-identity">
                  <div className="client-profile-page-avatar" role="img" aria-label={`${name}'s profile photo`}>
                    {userProfile?.profilePhotoUrl ? (
                      <img src={userProfile.profilePhotoUrl} alt={`${name}'s profile`} />
                    ) : (
                      name.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()
                    )}
                  </div>
                  <div className="client-profile-identity-copy">
                    <span>ACCOUNT HOLDER</span>
                    <h3>{name === 'there' ? 'Your account' : name}</h3>
                    <p>{user?.email}</p>
                  </div>
                  <span className="client-profile-page-status"><BadgeCheck size={15} /> Account active</span>
                </div>

                <dl className="client-profile-details-list">
                  <div>
                    <dt>WhatsApp number</dt>
                    <dd>{userProfile?.phone || 'Not added yet'}</dd>
                  </div>
                  <div>
                    <dt>Address</dt>
                    <dd className="client-profile-address-value">{formatCustomerAddress(userProfile)}</dd>
                  </div>
                  <div>
                    <dt>Business or brand</dt>
                    <dd>{userProfile?.businessName || 'Not added yet'}</dd>
                  </div>
                  <div>
                    <dt>Website</dt>
                    <dd>{userProfile?.website || 'Not added yet'}</dd>
                  </div>
                  <div>
                    <dt>Social profiles</dt>
                    <dd>
                      {userProfile?.socialLinks?.length
                        ? `${userProfile.socialLinks.length} ${userProfile.socialLinks.length === 1 ? 'link' : 'links'} added`
                        : 'Not added yet'}
                    </dd>
                  </div>
                </dl>
              </section>
            </div>

            {installPrompt && (
              <footer className="client-profile-signout-footer" style={{ marginBottom: '12px' }}>
                <div>
                  <strong>Install Muxx Client App</strong>
                  <span>Open your orders, previews, and team chat directly as an app.</span>
                </div>
                <button type="button" onClick={handleInstallClientApp}>
                  <Download size={16} /> Install App
                </button>
              </footer>
            )}

            <footer className="client-profile-signout-footer">
              <div>
                <strong>Sign out</strong>
                <span>Sign out of your Muxx account on this device.</span>
              </div>
              <button type="button" onClick={handleLogout}>
                <LogOut size={16} /> Sign out
              </button>
            </footer>
          </section>
        )}

        {activeTab === 'chat' && (
          <ClientChat
            key={user.uid}
            clientId={user.uid}
            clientName={userProfile?.name || user?.displayName || 'Client'}
            clientEmail={user.email}
            supportLink={supportLink}
          />
        )}

        {activeTab !== 'services' && activeTab !== 'chat' && activeTab !== 'profile' && (
          <>
            <section className="client-metrics" aria-label="Order summary">
              <article className="client-metric-card">
                <span className="client-metric-icon purple"><ShoppingBag size={19} /></span>
                <div><span>Total orders</span><strong>{loadingOrders ? '—' : orders.length}</strong></div>
              </article>
              <article className="client-metric-card">
                <span className="client-metric-icon orange"><Clock3 size={19} /></span>
                <div><span>Awaiting review</span><strong>{loadingOrders ? '—' : pendingCount}</strong></div>
              </article>
              <article className="client-metric-card">
                <span className="client-metric-icon cyan"><PackageCheck size={19} /></span>
                <div><span>Verified payments</span><strong>{loadingOrders ? '—' : verifiedCount}</strong></div>
              </article>
            </section>

            {activeTab === 'overview' && (
              <section className="client-profile-tasks client-orders-panel" aria-labelledby="client-profile-tasks-title">
                <div className="client-orders-heading">
                  <div>
                    <span className="client-section-eyebrow">Client profile</span>
                    <h2 id="client-profile-tasks-title">Complete your profile</h2>
                  </div>
                  <span className="client-profile-task-count">{completedProfileTasks} of {profileTasks.length} done</span>
                </div>
                {remainingProfileTasks.length ? (
                  <div className="client-profile-task-list">
                    {remainingProfileTasks.map((task) => {
                      const TaskIcon = task.icon;
                      return (
                        <article className="client-profile-task" key={task.id}>
                          <span className="client-profile-task-icon"><TaskIcon size={19} /></span>
                          <div>
                            <strong>{task.title}</strong>
                            <p>{task.description}</p>
                          </div>
                          <button type="button" onClick={() => openProfileEditor(task.id)}>
                            Add <ArrowRight size={15} />
                          </button>
                        </article>
                      );
                    })}
                  </div>
                ) : (
                  <div className="client-profile-tasks-complete" role="status">
                    <span><CheckCircle2 size={20} /></span>
                    <div>
                      <strong>Your profile is all set</strong>
                      <p>All profile tasks are complete.</p>
                    </div>
                  </div>
                )}
              </section>
            )}

            {activeTab === 'overview' && (
              <section className="client-overview-grid">
                <div className="client-orders-panel client-recent-orders">
                  <div className="client-orders-heading">
                    <div>
                      <span className="client-section-eyebrow">Your activity</span>
                      <h2>Recent orders</h2>
                    </div>
                    <button type="button" className="client-orders-link" onClick={() => setActiveTab('orders')}>
                      View all <ArrowRight size={16} />
                    </button>
                  </div>
                  {loadingOrders ? (
                    <div className="client-orders-loading"><span className="spinner" /> Loading your orders...</div>
                  ) : orders.length === 0 ? (
                    <div className="client-orders-empty compact">
                      <span className="client-empty-icon"><ShoppingBag size={24} /></span>
                      <h3>Your next project starts here</h3>
                      <p>Choose a service or package and your order updates will appear in this workspace.</p>
                      <button type="button" className="btn btn-primary" onClick={openServices}>
                        Explore services <ArrowRight size={16} />
                      </button>
                    </div>
                  ) : (
                    <div className="client-order-list">
                      {visibleOrders.map((order) => (
                        <article className="client-order-card" key={order.id}>
                          <div className="client-order-main">
                            <div className="client-order-icon"><PackageCheck size={19} /></div>
                            <div className="client-order-title">
                              <span className="client-order-reference">Order {order.id.slice(0, 8).toUpperCase()}</span>
                              <h3>{order.packageName || 'Service order'}</h3>
                              <p>{getOrderDescription(order)}</p>
                            </div>
                          </div>
                          <div className="client-order-details">
                            <span className={`client-order-status client-status-${getStatusKey(order.status)}`}>
                              {getStatusLabel(order.status)}
                            </span>
                            <strong>{order.currency || 'LKR'} {Number(order.amount || 0).toLocaleString()}</strong>
                            <time>{formatOrderDate(order.submittedAt)}</time>
                          </div>
                          <button
                            type="button"
                            className="client-order-detail-btn"
                            onClick={() => openOrderDetails(order)}
                            aria-label={`View details for order ${order.id.slice(0, 8)}`}
                          >
                            <Eye size={16} />
                          </button>
                        </article>
                      ))}
                    </div>
                  )}
                </div>

                <aside className="client-help-card">
                  <span className="client-help-icon"><MessageCircle size={20} /></span>
                  <span className="client-section-eyebrow">Need a hand?</span>
                  <h2>We’re here for your project</h2>
                  <p>Message our team about a new brief, an existing order, or the right service for your business.</p>
                  <button type="button" className="client-help-button" onClick={() => setActiveTab('chat')}>
                    Message the team <ArrowRight size={16} />
                  </button>
                  <a href={supportLink} target="_blank" rel="noreferrer" className="client-support-link client-support-link-urgent">
                    <Zap size={14} /> Urgent? Contact us on WhatsApp
                  </a>
                  <span className="client-help-hours">Your in-app conversation is private to you and the Muxx team.</span>
                </aside>
              </section>
            )}

            {activeTab === 'orders' && (
              <section className="client-orders-panel client-all-orders">
                <div className="client-orders-heading">
                  <div>
                    <span className="client-section-eyebrow">Order history</span>
                    <h2>All your orders</h2>
                  </div>
                  <Link to="/pricing" className="client-orders-link">
                    Choose a service <ArrowRight size={16} />
                  </Link>
                </div>
                <div className="client-order-tools">
                  <div className="client-search-wrap">
                    <Search size={16} />
                    <input
                      type="search"
                      aria-label="Search orders"
                      placeholder="Search orders or services"
                      value={orderSearch}
                      onChange={(event) => setOrderSearch(event.target.value)}
                    />
                  </div>
                  <div className="client-filter-tabs" role="group" aria-label="Filter orders">
                    {ORDER_FILTERS.map((filter) => (
                      <button
                        key={filter.id}
                        type="button"
                        className={orderFilter === filter.id ? 'active' : ''}
                        onClick={() => setOrderFilter(filter.id)}
                      >
                        {filter.label}
                      </button>
                    ))}
                  </div>
                </div>
                {loadingOrders ? (
                  <div className="client-orders-loading"><span className="spinner" /> Loading your orders...</div>
                ) : filteredOrders.length === 0 ? (
                  <div className="client-orders-empty">
                    <span className="client-empty-icon"><Search size={23} /></span>
                    <h3>{orders.length ? 'No matching orders' : 'No orders yet'}</h3>
                    <p>{orders.length ? 'Try another search or status filter.' : 'Your service orders will be listed here once submitted.'}</p>
                    {!orders.length && <button type="button" className="btn btn-primary" onClick={openServices}>Browse services</button>}
                  </div>
                ) : (
                  <div className="client-order-list">
                    {filteredOrders.map((order) => (
                      <article className="client-order-card" key={order.id}>
                        <div className="client-order-main">
                          <div className="client-order-icon"><PackageCheck size={19} /></div>
                          <div className="client-order-title">
                            <span className="client-order-reference">Order {order.id.slice(0, 8).toUpperCase()}</span>
                            <h3>{order.packageName || 'Service order'}</h3>
                            <p>{getOrderDescription(order)}</p>
                          </div>
                        </div>
                        <div className="client-order-details">
                          <span className={`client-order-status client-status-${getStatusKey(order.status)}`}>
                            {getStatusLabel(order.status)}
                          </span>
                          <strong>{order.currency || 'LKR'} {Number(order.amount || 0).toLocaleString()}</strong>
                          <time>{formatOrderDate(order.submittedAt)}</time>
                        </div>
                        <button
                          type="button"
                          className="client-order-detail-btn"
                          onClick={() => openOrderDetails(order)}
                          aria-label={`View details for order ${order.id.slice(0, 8)}`}
                        >
                          <Eye size={16} />
                        </button>
                      </article>
                    ))}
                  </div>
                )}
              </section>
            )}
          </>
        )}

        {activeTab === 'overview' && (
          <section className="client-featured-services">
            <div className="client-orders-heading">
              <div>
                <span className="client-section-eyebrow">Made for your next idea</span>
                <h2>Popular services</h2>
              </div>
              <button type="button" className="client-orders-link" onClick={openServices}>
                Explore all <ArrowRight size={16} />
              </button>
            </div>
            <div className="client-service-grid">
              {catalog.slice(0, 3).map((item) => (
                <article className="client-service-card" key={`${item.catalogType}-${item.id}`}>
                  <span className={`client-service-kind ${item.catalogType}`}>
                    {item.catalogType === 'package' ? 'Package' : item.category || 'Service'}
                  </span>
                  <h3>{item.name}</h3>
                  <p>{item.description || item.period || 'Creative service by MUXX Digital.'}</p>
                  <div className="client-service-footer">
                    <strong>{item.currency || 'LKR'} {Number(item.price || 0).toLocaleString()}</strong>
                    <button type="button" onClick={() => handleStartOrder(item)} aria-label={`Order ${item.name}`}>
                      <ArrowRight size={18} />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {activeTab === 'services' && (
          <section className="client-orders-panel client-services-panel">
            <div className="client-orders-heading">
              <div>
                <span className="client-section-eyebrow">Pick what you need</span>
                <h2>Services & packages</h2>
              </div>
              <Link to="/pricing" className="client-orders-link">Full pricing <ArrowRight size={16} /></Link>
            </div>
            <div className="client-service-tools">
              <div className="client-search-wrap">
                <Search size={16} />
                <input
                  type="search"
                  aria-label="Search services"
                  placeholder="Search services and packages"
                  value={serviceSearch}
                  onChange={(event) => setServiceSearch(event.target.value)}
                />
              </div>
              <div className="client-filter-tabs" role="group" aria-label="Filter services">
                {[
                  { id: 'all', label: 'Everything' },
                  { id: 'service', label: 'Individual services' },
                  { id: 'package', label: 'Packages' },
                ].map((filter) => (
                  <button
                    key={filter.id}
                    type="button"
                    className={catalogFilter === filter.id ? 'active' : ''}
                    onClick={() => setCatalogFilter(filter.id)}
                  >
                    {filter.label}
                  </button>
                ))}
              </div>
            </div>
            {filteredCatalog.length ? (
              <div className="client-service-grid">
                {filteredCatalog.map((item) => (
                  <article className="client-service-card" key={`${item.catalogType}-${item.id}`}>
                    <span className={`client-service-kind ${item.catalogType}`}>
                      {item.catalogType === 'package' ? item.badge || 'Package' : item.category || 'Service'}
                    </span>
                    <h3>{item.name}</h3>
                    <p>{item.description || item.period || 'A tailored creative service from MUXX Digital.'}</p>
                    {item.features?.length > 0 && (
                      <ul className="client-package-features">
                        {item.features.slice(0, 3).map((feature) => (
                          <li key={feature.label}><BadgeCheck size={14} /> {feature.label}: {feature.value}</li>
                        ))}
                      </ul>
                    )}
                    <div className="client-service-footer">
                      <div>
                        <strong>{item.currency || 'LKR'} {Number(item.price || 0).toLocaleString()}</strong>
                        {item.deliveryTime && <span>{item.deliveryTime} delivery</span>}
                        {item.period && <span>{item.period}</span>}
                      </div>
                      <button type="button" onClick={() => handleStartOrder(item)}>
                        <ArrowRight size={16} /> Order
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="client-orders-empty">
                <span className="client-empty-icon"><Search size={23} /></span>
                <h3>No services found</h3>
                <p>Try a different search, or contact our team for a custom request.</p>
                <a href={supportLink} className="client-orders-link" target="_blank" rel="noreferrer">Request a custom service <ArrowRight size={15} /></a>
              </div>
            )}
          </section>
        )}
      </div>

      {selectedOrder && (
        <div className="client-order-modal-backdrop" onClick={() => setSelectedOrderId('')}>
          <section
            className="client-order-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="client-order-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="client-order-modal-heading">
              <div>
                <span className="client-section-eyebrow">Order details</span>
                <h2 id="client-order-modal-title">{selectedOrder.packageName || 'Service order'}</h2>
              </div>
              <button type="button" onClick={() => setSelectedOrderId('')} aria-label="Close order details"><X size={19} /></button>
            </div>
            <div className="client-order-modal-meta">
              <span>Order {selectedOrder.id.slice(0, 8).toUpperCase()}</span>
              <span><CalendarDays size={14} /> {formatOrderDate(selectedOrder.submittedAt)}</span>
              <span className={`client-order-status client-status-${getStatusKey(selectedOrder.status)}`}>
                {getStatusLabel(selectedOrder.status)}
              </span>
            </div>
            <h3 className="client-modal-subheading">What you ordered</h3>
            <div className="client-modal-items">
              {(selectedOrder.items || [{ name: selectedOrder.packageName || selectedOrder.planId, quantity: 1, total: selectedOrder.amount }]).map((item, index) => (
                <div key={`${item.id || item.name}-${index}`}>
                  <span>{item.name} {item.quantity > 1 ? `× ${item.quantity}` : ''}</span>
                  <strong>{selectedOrder.currency || 'LKR'} {Number(item.total ?? item.price ?? 0).toLocaleString()}</strong>
                </div>
              ))}
            </div>
            <div className="client-modal-total">
              <span>Order total</span>
              <strong>{selectedOrder.currency || 'LKR'} {Number(selectedOrder.amount || 0).toLocaleString()}</strong>
            </div>
            {selectedOrder.advancePaymentStatus && (
              <section className="client-order-payment-progress">
                <h3 className="client-modal-subheading">Payment progress</h3>
                <p>50% advance: <strong>{selectedOrder.currency || 'LKR'} {Number(selectedOrder.advanceAmount || 0).toLocaleString()}</strong> · {selectedOrder.advancePaymentStatus}</p>
                <p>Remaining balance: <strong>{selectedOrder.currency || 'LKR'} {Number(selectedOrder.balanceAmount || 0).toLocaleString()}</strong> · {selectedOrder.balancePaymentStatus}</p>
                <p className="client-order-payment-note">The original design stays locked until the balance is verified.</p>
              </section>
            )}
            {selectedOrder.advancePaymentStatus === 'Rejected' && (
              <form className="client-order-balance-form" onSubmit={handleSubmitAdvanceSlip}>
                <h3>Resubmit your 50% advance receipt</h3>
                <p>Transfer LKR {Number(selectedOrder.advanceAmount || 0).toLocaleString()} and upload the corrected receipt.</p>
                <div className="client-order-bank-details">
                  <span>{BANK_DETAILS.bankName}</span>
                  <span>{BANK_DETAILS.accountName}</span>
                  <strong>{BANK_DETAILS.accountNumber}</strong>
                  <span>{BANK_DETAILS.branch}</span>
                </div>
                {advanceSlipPreview ? (
                  <div className="client-balance-slip-preview">
                    <img src={advanceSlipPreview} alt="Selected advance payment receipt" />
                    <button type="button" className="btn btn-secondary" onClick={() => {
                      setAdvanceSlipFile(null);
                      setAdvanceSlipPreview('');
                    }}>
                      Change receipt
                    </button>
                  </div>
                ) : (
                  <label className="client-order-file-label">
                    Choose receipt (JPG/PNG, up to 5MB)
                    <input type="file" accept="image/png,image/jpeg" onChange={handleAdvanceSlipChange} />
                  </label>
                )}
                <button type="submit" className="btn btn-primary" disabled={!advanceSlipFile || isOrderActionBusy}>
                  Resubmit advance receipt
                </button>
              </form>
            )}
            {selectedOrder.notes && (
              <div className="client-modal-notes">
                <h3>Your project brief</h3>
                <p>{selectedOrder.notes}</p>
              </div>
            )}
            {selectedOrder.advancePaymentStatus === 'Verified' && selectedOrder.previewPath && (
              <section className="client-order-preview-section">
                <h3 className="client-modal-subheading">Watermarked design preview</h3>
                {orderPreviewUrl ? (
                  <img className="client-order-preview-image" src={orderPreviewUrl} alt="Watermarked preview of your design" />
                ) : orderPreviewError ? (
                  <p className="client-dashboard-error" role="alert">{orderPreviewError}</p>
                ) : (
                  <p>Loading your protected watermarked preview...</p>
                )}
                <p className="client-order-payment-note">This watermarked PNG is for review only. The original file is available after full payment.</p>
                {selectedOrder.revisionStatus === 'Requested' && (
                  <p className="client-order-workflow-status">Revision request: awaiting the design team</p>
                )}
                {selectedOrder.revisionStatus === 'In Progress' && (
                  <p className="client-order-workflow-status">Your requested revision is in progress.</p>
                )}
                {selectedOrder.revisionStatus === 'Completed' && (
                  <p className="client-order-workflow-status">The requested revision is ready for your review.</p>
                )}

                {!selectedOrder.previewApproved
                  && Boolean(orderPreviewUrl)
                  && selectedOrder.revisionStatus !== 'Requested'
                  && selectedOrder.revisionStatus !== 'In Progress'
                  && selectedOrder.balancePaymentStatus !== 'Verified' && (
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={handleApproveOrderPreview}
                      disabled={isOrderActionBusy}
                    >
                      Approve preview &amp; continue to balance
                    </button>
                )}

                {!selectedOrder.previewApproved
                  && Boolean(orderPreviewUrl)
                  && selectedOrder.revisionStatus !== 'Requested'
                  && selectedOrder.revisionStatus !== 'In Progress'
                  && selectedOrder.balancePaymentStatus !== 'Verified' && (
                    <form className="client-order-revision-form" onSubmit={handleRequestOrderRevision}>
                      <label htmlFor="client-order-revision">Request a revision before paying the balance</label>
                      <textarea
                        id="client-order-revision"
                        rows={3}
                        maxLength={2000}
                        value={revisionDraft}
                        onChange={(event) => setRevisionDraft(event.target.value)}
                        placeholder="Describe the changes you would like..."
                      />
                      <button type="submit" className="btn btn-secondary" disabled={!revisionDraft.trim() || isOrderActionBusy}>
                        Send revision request
                      </button>
                    </form>
                )}

                {selectedOrder.previewApproved
                  && ['Payment Due', 'Rejected'].includes(selectedOrder.balancePaymentStatus) && (
                    <form className="client-order-balance-form" onSubmit={handleSubmitBalanceSlip}>
                      <h3>Submit the remaining balance</h3>
                      <p>Transfer LKR {Number(selectedOrder.balanceAmount || 0).toLocaleString()} and upload your bank receipt.</p>
                      <div className="client-order-bank-details">
                        <span>{BANK_DETAILS.bankName}</span>
                        <span>{BANK_DETAILS.accountName}</span>
                        <strong>{BANK_DETAILS.accountNumber}</strong>
                        <span>{BANK_DETAILS.branch}</span>
                      </div>
                      {balanceSlipPreview ? (
                        <div className="client-balance-slip-preview">
                          <img src={balanceSlipPreview} alt="Selected balance payment receipt" />
                          <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={() => {
                              setBalanceSlipFile(null);
                              setBalanceSlipPreview('');
                            }}
                          >
                            Change receipt
                          </button>
                        </div>
                      ) : (
                        <label className="client-order-file-label">
                          Choose receipt (JPG/PNG, up to 5MB)
                          <input type="file" accept="image/png,image/jpeg" onChange={handleBalanceSlipChange} />
                        </label>
                      )}
                      <button type="submit" className="btn btn-primary" disabled={!balanceSlipFile || isOrderActionBusy}>
                        Submit balance receipt
                      </button>
                    </form>
                )}
                {selectedOrder.balancePaymentStatus === 'Pending Verification' && (
                  <p className="client-order-workflow-status">Your balance receipt is awaiting admin verification.</p>
                )}
                {(selectedOrder.balancePaymentStatus === 'Verified' || selectedOrder.releaseOverride) ? (
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={handleDownloadOriginal}
                    disabled={isOrderActionBusy}
                  >
                    {isOrderActionBusy ? 'Preparing download...' : `Download original${selectedOrder.releaseOverride && selectedOrder.balancePaymentStatus !== 'Verified' ? ' (admin released)' : ''}`}
                  </button>
                ) : selectedOrder.originalPath ? (
                  <p className="client-order-locked-note">Original file locked until the balance is verified.</p>
                ) : null}
                {selectedOrder.releaseOverrideReason && (
                  <p className="client-order-payment-note">Admin release note: {selectedOrder.releaseOverrideReason}</p>
                )}
              </section>
            )}
            {orderActionError && <p className="client-dashboard-error" role="alert">{orderActionError}</p>}
            {orderActionMessage && <p className="client-order-workflow-status" role="status">{orderActionMessage}</p>}
            <div className="client-modal-actions">
              {(selectedOrder.advanceSlipUrl || selectedOrder.slipUrl) && (
                <a href={selectedOrder.advanceSlipUrl || selectedOrder.slipUrl} target="_blank" rel="noreferrer" className="btn btn-secondary">
                  <Eye size={16} /> View advance slip
                </a>
              )}
              {selectedOrder.balanceSlipUrl && (
                <a href={selectedOrder.balanceSlipUrl} target="_blank" rel="noreferrer" className="btn btn-secondary">
                  <Eye size={16} /> View balance slip
                </a>
              )}
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setSelectedOrderId('');
                  setActiveTab('chat');
                }}
              >
                <MessageCircle size={16} /> Message team
              </button>
              <a
                href={`https://wa.me/${supportPhone}?text=${encodeURIComponent(`Hi MUXX Digital, I have an update about order ${selectedOrder.id.slice(0, 8).toUpperCase()}.`)}`}
                target="_blank"
                rel="noreferrer"
                className="btn btn-primary"
              >
                <MessageCircle size={16} /> WhatsApp
              </a>
            </div>
          </section>
        </div>
      )}

      {isProfileEditorOpen && (
        <div className="client-order-modal-backdrop" onClick={closeProfileEditor}>
          <section
            className={`client-order-modal client-profile-modal ${profileEditorTaskId !== null ? 'is-task-editor' : ''}`}
            role="dialog"
            aria-modal="true"
            aria-labelledby="client-profile-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="client-order-modal-heading client-profile-modal-heading">
              <div className="client-profile-modal-heading-main">
                <span className="client-profile-modal-heading-icon"><ProfileEditorIcon size={20} /></span>
                <div className="client-profile-modal-heading-copy">
                  <span className="client-section-eyebrow">{selectedProfileTask ? 'Profile task' : 'Your account'}</span>
                  <h2 id="client-profile-modal-title">{profileEditorTitle}</h2>
                  <p className="client-profile-modal-description">
                    {selectedProfileTask?.description || 'Keep your details current for a smoother client experience.'}
                  </p>
                </div>
              </div>
              <button type="button" onClick={closeProfileEditor} aria-label="Close profile editor"><X size={19} /></button>
            </div>
            <form className="client-profile-form" onSubmit={handleSaveProfile}>
              {(profileEditorTaskId === null || profileEditorTaskId === 'photo') && (
                <div className="client-profile-photo-picker">
                  <div className="client-profile-photo-preview">
                    {profilePhotoPreview ? (
                      <img src={profilePhotoPreview} alt="Profile preview" />
                    ) : (
                      <UserRound size={27} />
                    )}
                  </div>
                  <label className="client-photo-upload">
                    <Upload size={15} /> Choose profile photo
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleProfilePhotoChange}
                    />
                  </label>
                  <span>JPG, PNG, or WebP up to 5 MB</span>
                </div>
              )}

              {profileError && <div className="client-dashboard-error" role="alert">{profileError}</div>}

              {profileEditorTaskId !== 'photo' && (
                <div className={`client-profile-modal-grid${profileEditorTaskId !== null && profileEditorTaskId !== 'address' ? ' is-task-editor-grid' : ''}`}>
                  {profileEditorTaskId === null && (
                    <>
                      <label className="input-group">
                        <span className="input-label">First name</span>
                        <input
                          className="input-field"
                          autoComplete="given-name"
                          maxLength={50}
                          required
                          value={profileDraft.firstName}
                          onChange={(event) => setProfileDraft((current) => ({ ...current, firstName: event.target.value }))}
                        />
                      </label>
                      <label className="input-group">
                        <span className="input-label">Last name</span>
                        <input
                          className="input-field"
                          autoComplete="family-name"
                          maxLength={50}
                          required
                          value={profileDraft.lastName}
                          onChange={(event) => setProfileDraft((current) => ({ ...current, lastName: event.target.value }))}
                        />
                      </label>
                    </>
                  )}
                  {(profileEditorTaskId === null || profileEditorTaskId === 'phone') && (
                    <label className="input-group">
                      <span className="input-label">WhatsApp number{profileEditorTaskId === null ? ' (optional)' : ''}</span>
                      <input
                        className="input-field"
                        type="tel"
                        autoComplete="tel"
                        inputMode="tel"
                        maxLength={25}
                        required={profileEditorTaskId === 'phone'}
                        value={profileDraft.phone}
                        onChange={(event) => setProfileDraft((current) => ({ ...current, phone: event.target.value }))}
                      />
                    </label>
                  )}
                  {(profileEditorTaskId === null || profileEditorTaskId === 'address') && (
                    <div className="client-profile-address-fields client-profile-wide-field">
                      <div className="client-profile-address-heading">
                        <span className="input-label">Address details</span>
                        <p>Enter your location in separate fields.</p>
                      </div>
                      <div className="client-profile-address-grid">
                        <label className="input-group client-profile-address-field-wide">
                          <span className="input-label">Address line 1</span>
                          <input
                            className="input-field"
                            autoComplete="address-line1"
                            maxLength={500}
                            placeholder="Street address"
                            required={profileEditorTaskId === 'address'}
                            value={profileDraft.addressLine1}
                            onChange={(event) => setProfileDraft((current) => ({ ...current, addressLine1: event.target.value }))}
                          />
                        </label>
                        <label className="input-group client-profile-address-field-wide">
                          <span className="input-label">Address line 2</span>
                          <input
                            className="input-field"
                            autoComplete="address-line2"
                            maxLength={200}
                            placeholder="Apartment, suite, unit"
                            value={profileDraft.addressLine2}
                            onChange={(event) => setProfileDraft((current) => ({ ...current, addressLine2: event.target.value }))}
                          />
                        </label>
                        <label className="input-group">
                          <span className="input-label">City / town</span>
                          <input
                            className="input-field"
                            autoComplete="address-level2"
                            maxLength={100}
                            required={profileEditorTaskId === 'address'}
                            value={profileDraft.city}
                            onChange={(event) => setProfileDraft((current) => ({ ...current, city: event.target.value }))}
                          />
                        </label>
                        {profileDraft.country === 'Sri Lanka' ? (
                        <div className="input-group">
                          <span className="input-label" id="client-profile-region-label">State / province</span>
                          <ProfileDropdown
                            id="client-profile-region"
                            labelId="client-profile-region-label"
                            value={profileDraft.regionIsCustom ? 'other' : profileDraft.region}
                            options={SRI_LANKAN_PROVINCE_OPTIONS}
                            placeholder="Select a province"
                            onChange={(value) => {
                              setProfileDraft((current) => ({
                                ...current,
                                region: value === 'other' ? (
                                  SRI_LANKAN_PROVINCES.includes(current.region) ? '' : current.region
                                ) : value,
                                regionIsCustom: value === 'other',
                              }));
                            }}
                          />
                          {profileDraft.regionIsCustom && (
                            <label className="input-group">
                              <span className="input-label">Other state / province</span>
                              <input
                                className="input-field"
                                autoComplete="address-level1"
                                maxLength={100}
                                placeholder="State / province"
                                value={profileDraft.region}
                                onChange={(event) => setProfileDraft((current) => ({ ...current, region: event.target.value }))}
                              />
                            </label>
                          )}
                        </div>
                        ) : (
                        <label className="input-group">
                          <span className="input-label">State / province</span>
                          <input
                            className="input-field"
                            autoComplete="address-level1"
                            maxLength={100}
                            placeholder="State / province"
                            value={profileDraft.region}
                            onChange={(event) => setProfileDraft((current) => ({ ...current, region: event.target.value }))}
                          />
                        </label>
                        )}
                        <label className="input-group">
                          <span className="input-label">Postal / ZIP code</span>
                          <input
                            className="input-field"
                            autoComplete="postal-code"
                            maxLength={32}
                            value={profileDraft.postalCode}
                            onChange={(event) => setProfileDraft((current) => ({ ...current, postalCode: event.target.value }))}
                          />
                        </label>
                        <label className="input-group">
                          <span className="input-label" id="client-profile-country-label">Country</span>
                          <ProfileDropdown
                            id="client-profile-country"
                            labelId="client-profile-country-label"
                            value={profileDraft.country}
                            options={profileDraft.country && !COUNTRY_OPTIONS.some(({ value }) => value === profileDraft.country)
                              ? [{ value: profileDraft.country, label: profileDraft.country }, ...COUNTRY_OPTIONS]
                              : COUNTRY_OPTIONS}
                            placeholder="Select a country"
                            searchPlaceholder="Search countries..."
                            searchable
                            onChange={(value) => setProfileDraft((current) => ({ ...current, country: value }))}
                          />
                        </label>
                      </div>
                    </div>
                  )}
                  {(profileEditorTaskId === null || profileEditorTaskId === 'brand') && (
                    <>
                      <label className="input-group">
                        <span className="input-label">Business or brand name{profileEditorTaskId === null ? ' (optional)' : ''}</span>
                        <input
                          className="input-field"
                          autoComplete="organization"
                          maxLength={120}
                          required={profileEditorTaskId === 'brand'}
                          value={profileDraft.businessName}
                          onChange={(event) => setProfileDraft((current) => ({ ...current, businessName: event.target.value }))}
                        />
                      </label>
                      <label className="input-group client-profile-wide-field">
                        <span className="input-label">Website (optional)</span>
                        <input
                          className="input-field"
                          type="text"
                          maxLength={2000}
                          placeholder="https://yourbrand.com"
                          value={profileDraft.website}
                          onChange={(event) => setProfileDraft((current) => ({ ...current, website: event.target.value }))}
                        />
                      </label>
                      <div className="client-social-links" role="group" aria-labelledby="client-social-links-title">
                        <div className="client-social-links-heading">
                          <div>
                            <span className="input-label" id="client-social-links-title">Social media links</span>
                            <p>Share profiles people can use to find your brand.</p>
                          </div>
                          <button
                            type="button"
                            className="client-social-link-add"
                            onClick={addSocialLink}
                            disabled={profileDraft.socialLinks.length >= MAX_SOCIAL_LINKS}
                          >
                            <Plus size={15} /> Add link
                          </button>
                        </div>
                        {profileDraft.socialLinks.length === 0 ? (
                          <p className="client-social-links-empty">No social links added yet.</p>
                        ) : (
                          <div className="client-social-link-list">
                            {profileDraft.socialLinks.map((link, index) => (
                              <div className="client-social-link-row" key={`social-link-${index}`}>
                                <label className="input-group">
                                  <span className="input-label">Platform</span>
                                  <select
                                    className="input-field"
                                    value={link.platform}
                                    onChange={(event) => updateSocialLink(index, 'platform', event.target.value)}
                                  >
                                    {SOCIAL_PLATFORMS.map((platform) => (
                                      <option value={platform.value} key={platform.value}>{platform.label}</option>
                                    ))}
                                  </select>
                                </label>
                                <label className="input-group">
                                  <span className="input-label">Profile URL</span>
                                  <input
                                    className="input-field"
                                    type="url"
                                    maxLength={2048}
                                    placeholder="https://..."
                                    value={link.url}
                                    onChange={(event) => updateSocialLink(index, 'url', event.target.value)}
                                  />
                                </label>
                                <button
                                  type="button"
                                  className="client-social-link-remove"
                                  aria-label={`Remove ${SOCIAL_PLATFORMS.find((platform) => platform.value === link.platform)?.label || 'social'} link`}
                                  onClick={() => removeSocialLink(index)}
                                >
                                  <X size={15} />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                        <span className="client-social-link-count">
                          {profileDraft.socialLinks.length} of {MAX_SOCIAL_LINKS} links
                        </span>
                      </div>
                    </>
                  )}
                </div>
              )}
              <div className="client-profile-modal-actions">
                <div className="client-profile-modal-action-buttons">
                  <button type="button" className="client-profile-cancel" onClick={closeProfileEditor}>Cancel</button>
                  <button type="submit" className="btn btn-primary" disabled={isSavingProfile}>
                    {isSavingProfile ? <span className="spinner" /> : selectedProfileTask ? 'Save' : 'Save profile'}
                  </button>
                </div>
              </div>
            </form>
          </section>
        </div>
      )}

      {userProfile?.onboardingCompleted === false && (
        <div className="client-tour-backdrop">
          <section
            className="client-tour-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="client-tour-title"
          >
            <div className="client-tour-topline">
              <span>Getting started · {tourStep + 1} of {ONBOARDING_STEPS.length}</span>
              <button type="button" onClick={() => finishOnboardingTour(false)} disabled={isSavingTour}>
                Skip tour
              </button>
            </div>
            <div className="client-tour-progress" aria-hidden="true">
              {ONBOARDING_STEPS.map((step, index) => (
                <span className={index <= tourStep ? 'is-active' : ''} key={step.title} />
              ))}
            </div>
            <div className="client-tour-icon"><Compass size={25} /></div>
            <h2 id="client-tour-title">{ONBOARDING_STEPS[tourStep].title}</h2>
            <p>{ONBOARDING_STEPS[tourStep].description}</p>
            {tourError && <div className="client-dashboard-error" role="alert">{tourError}</div>}
            <div className="client-tour-actions">
              {tourStep > 0 && (
                <button
                  type="button"
                  className="client-profile-cancel"
                  onClick={() => setTourStep((currentStep) => currentStep - 1)}
                  disabled={isSavingTour}
                >
                  <ArrowLeft size={16} /> Back
                </button>
              )}
              <button type="button" className="btn btn-primary" onClick={handleTourNext} disabled={isSavingTour}>
                {isSavingTour ? <span className="spinner" /> : tourStep === ONBOARDING_STEPS.length - 1 ? 'Start browsing' : 'Next'}
                {!isSavingTour && <ArrowRight size={16} />}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
