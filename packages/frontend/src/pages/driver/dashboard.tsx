import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/router';
import type { NextPageWithLayout } from '../_app';
import { ChevronRight, Search, AlertCircle, CheckCircle2, Circle, Clock, DollarSign, MapPin, Navigation, Star, Timer, Zap } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { DriverLayout } from '@/components/driver/layout/DriverLayout';
import { MapContainer } from '@/components/map/MapContainer';
import { IncomingRequestPanel } from '@/components/driver/booking/IncomingRequestPanel';
import { DriverGoingToPickup } from '@/components/driver/booking/DriverGoingToPickup';
import { DriverOverviewSection } from '@/components/driver/dashboard/DriverOverviewSection';
import { DriverOnboardingStatusCard } from '@/components/driver/dashboard/DriverOnboardingStatusCard';
import { api } from '@/services/api';
import { useCurrentLocation } from '@/hooks/useCurrentLocation';
import { useAuth } from '@/context/AuthContext';
import { socketService } from '@/services/socket';
import { DriverOnlineIdle, DriverArrivedDestination, DriverPaymentConfirmation, DriverRideCompleted, DriverActiveTrip } from '@/components/driver/home/DriverComponents';

// --- Types ---
type DriverStatus = 'offline' | 'online' | 'searching' | 'request' | 'pickup_nav' | 'arrived_pickup' | 'otp_verification' | 'in_progress' | 'arrived_destination' | 'payment' | 'completed';

interface Ride {
    _id?: string;
    tripId: string;
    rideId: string;
    status: string;
    rider: {
        id: string;
        name: string;
        rating: number;
        profileImage?: string;
        totalTrips: number;
        phone?: string;
    };
    vehicle: {
        type: string;
        model?: string;
        image?: string;
        transmission?: string;
    };
    pickup: {
        lat: number;
        lng: number;
        address: string;
        name: string;
        distanceFromDriver?: string;
    };
    dropoff: {
        lat: number;
        lng: number;
        address: string;
        name: string;
    };
    fare: number;
    distance: number;
    duration: number;
    paymentMethod: 'cash' | 'online' | 'wallet' | 'CASH' | 'WALLET' | 'UPI' | 'CARD';
    rideType?: string;
    notes?: string;
    otp?: string;
    driverInfo?: any;
    createdAt?: string;
}

interface PerformanceStats {
    earnings: { time: string; amount: number }[];
    trips: { day: string; trips: number }[];
    stats: {
        totalEarnings?: number;
        totalTrips?: number;
        acceptanceRate: number;
        completionRate: number;
        rating: number;
    };
}

// --- Dummy Data ---


const DUMMY_DRIVER_LOC = { lat: 17.4400, lng: 78.3800, name: "Madhapur, Hyderabad" }; // Nearby

const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371; // km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return (R * c).toFixed(1);
};


const DriverDashboard: NextPageWithLayout = () => {
    const containerRef = useRef<HTMLDivElement>(null);
    const isResizingRef = useRef(false);
    const router = useRouter();
    const [leftPanelWidth, setLeftPanelWidth] = useState(35); // Initial %

    // --- State ---
    const [status, setStatus] = useState<DriverStatus>('offline');
    const [ride, setRide] = useState<Ride | null>(null);
    /* const [isQueueModeOn, setIsQueueModeOn] = useState(false); */

    // Onboarding State (Mocked)
    const [isOnboardingCompleted] = useState(false);
    const [onboardingStep] = useState(1);

    // Location Hook
    const { location: realLocation /*, isEnabled: isLocationEnabled, toggleLocation: toggleLocationTracking, loading: locLoading */ } = useCurrentLocation();
    const { user, loading: authLoading } = useAuth();

    // Socket & Data
    const [socket, setSocket] = useState<import('socket.io-client').Socket | null>(null);
    const [currentDriver, setCurrentDriver] = useState<any>(null);
    const [profileLoading, setProfileLoading] = useState(true);
    const [performance, setPerformance] = useState<PerformanceStats | null>(null);

    // Role-based access is now handled by RoleGuard in DriverLayout.
    // Redundant manual check removed to prevent flickering.

    // Fetch Driver Profile & Status
    useEffect(() => {
        // Access control is handled by RoleGuard in DriverLayout.
        if (!user || user.role?.toLowerCase() !== 'driver') return;

        const fetchData = async () => {
            try {
                // Fetch Profile
                // Use plural 'drivers' to hit the MongoDB controller
                const profileRes = await api.get('/drivers/profile');
                if (profileRes.success) {
                    setCurrentDriver(profileRes.data);
                }

                // Fetch Status
                const statusRes = await api.get('/drivers/status');
                if (statusRes.success) {
                    const isOnline = statusRes.data.isOnline;
                    if (isOnline) setStatus('online');
                    else setStatus('offline');
                }

                // Fetch Performance
                const perfRes = await api.get('/drivers/performance');
                if (perfRes.success) {
                    setPerformance(perfRes.data);
                }
            } catch (error) {
                console.error("Failed to fetch driver data", error);
            } finally {
                setProfileLoading(false);
            }
        };

        fetchData();
    }, [user]);

    // Safety timeout
    useEffect(() => {
        const timer = setTimeout(() => {
            if (profileLoading) {
                setProfileLoading(false);
            }
        }, 3000);
        return () => clearTimeout(timer);
    }, [profileLoading]);

    /* const isLoading = authLoading || profileLoading; */

    // Adjust layout for Incoming Request
    useEffect(() => {
        if (status === 'request') {
            setLeftPanelWidth(28);
        } else if (status === 'online' || status === 'offline') {
            // Restore default or keep previous
            // setLeftPanelWidth(35);
        }
    }, [status]);

    // Socket Connection
    useEffect(() => {
        if (!user) return;

        // Use the singleton socket service which handles Auth Token
        const newSocket = socketService.connect();
        setSocket(newSocket);

        const onConnect = () => {
            console.log("[Dashboard] Socket connected, registering driver...", user.id);
            // We still emit this so TripService tracks the socket ID mapping
            newSocket.emit('register-driver', { ...user, ...currentDriver });

            // If we are already online, make sure the new socket system knows
            if (status === 'online') {
                newSocket.emit('driver:online', {
                    userId: user.id,
                    location: realLocation || { lat: 17.4475, lng: 78.3755 },
                    vehicleType: currentDriver?.vehicleType || 'standard'
                });
            }
        };

        if (newSocket.connected) {
            onConnect();
        } else {
            newSocket.on('connect', onConnect);
        }

        const onNewRide = (trip: any) => {
            if (status !== 'online') return;

            console.log("[Dashboard] New ride received. vehicle.image:", trip.vehicle?.image || '(none ??? rider has no vehicle photo)');
            console.log("[Dashboard] Full ride data:", trip);
            // Verify if trip has rider info
            const riderData = (trip.rider || {}) as any;

            const formattedRide = {
                ...trip,
                tripId: trip.tripId, // Correctly use tripId from payload
                rideId: trip.tripId,
                _id: trip.tripId,    // Map _id to tripId for consistency
                rider: {
                    id: riderData._id || riderData.id,
                    name: riderData.name || "Rider",
                    rating: riderData.rating || 5.0,
                    profileImage: riderData.profileImage || "/rider-app-assets/user-avatar.png",
                    totalTrips: riderData.totalTrips || 0,
                    phone: riderData.phone
                },
                vehicle: {
                    type: trip.vehicle?.type || trip.vehicleType || 'Standard',
                    model: trip.vehicle?.model,
                    image: trip.vehicle?.image,
                    transmission: trip.vehicle?.transmission || trip.transmission || 'Auto'
                },
                pickup: {
                    address: trip.pickup?.address || trip.pickup?.name,
                    lat: trip.pickup?.lat,
                    lng: trip.pickup?.lng,
                    name: trip.pickup?.name || trip.pickup?.address || 'Pickup',
                    distanceFromDriver: 'Nearby'
                },
                dropoff: {
                    address: trip.dropoff?.address || trip.dropoff?.name,
                    lat: trip.dropoff?.lat,
                    lng: trip.dropoff?.lng,
                    name: trip.dropoff?.name || trip.dropoff?.address || 'Dropoff'
                },
                fare: trip.fare,
                distance: trip.distance,
                duration: trip.duration,
                paymentMethod: trip.paymentMethod || 'cash',
                status: trip.status || 'REQUESTED',
                rideType: trip.serviceType || trip.vehicleType,
                notes: trip.notes || '',
                createdAt: trip.createdAt || new Date().toISOString()
            };

            setRide(formattedRide);
            setStatus('request');
        };

        const onRideTaken = (data: { rideId: string }) => {
            // If another driver took it, clear it
            setRide((prev: any) => {
                if (prev && prev.rideId === data.rideId) {
                    setStatus('online');
                    return null;
                }
                return prev;
            });
        };

        // New socket event handler for ride:incoming_request
        const onIncomingRequest = (data: any) => {
            if (status !== 'online') return;

            console.log("[Dashboard] Incoming ride request:", data);

            // Format data for IncomingRequestPanel
            const formattedRide = {
                _id: data.tripId,              // CRITICAL: Map for handleAcceptRide
                tripId: data.tripId,
                rideId: data.tripId,
                rider: {
                    id: data.rider.id,
                    name: data.rider.name || "Rider",
                    profileImage: data.rider.profileImage,
                    rating: data.rider.rating || 5.0,
                    totalTrips: data.rider.totalTrips || 0,
                    phone: data.rider.phone
                } as Ride['rider'],
                vehicle: {
                    type: data.vehicle?.type || data.vehicleType || 'Standard',
                    model: data.vehicle?.model,
                    image: data.vehicle?.image,
                    transmission: data.vehicle?.transmission || data.transmission || 'Auto',
                },
                pickup: {
                    lat: data.pickup.lat,
                    lng: data.pickup.lng,
                    name: data.pickup.name || data.pickup.address || 'Pickup',
                    address: data.pickup.address,
                    distanceFromDriver: data.pickup.distanceFromDriver
                } as Ride['pickup'],
                dropoff: {
                    lat: data.dropoff.lat,
                    lng: data.dropoff.lng,
                    name: data.dropoff.name || data.dropoff.address || 'Dropoff',
                    address: data.dropoff.address
                } as Ride['dropoff'],
                fare: data.fare,
                distance: data.distance,
                duration: data.duration,
                paymentMethod: data.paymentMethod,
                status: data.status || 'REQUESTED',
                rideType: data.rideType,
                notes: data.notes,
                createdAt: data.createdAt
            };

            setRide(formattedRide);
            setStatus('request');
        };

        newSocket.on('NEW_RIDE_REQUEST', onNewRide);
        newSocket.on('RIDE_TAKEN', onRideTaken);
        newSocket.on('ride:incoming_request', onIncomingRequest);

        // When rider cancels ??? immediately collapse the incoming request panel
        const onRideCancelled = (data: { tripId?: string; rideId?: string }) => {
            console.log('[Dashboard] RIDE_CANCELLED received ??? collapsing incoming request panel', data);
            setRide((prev: any) => {
                // Only clear if the cancelled trip matches current ride (or if no tripId sent, clear anyway)
                const tripId = data?.tripId || data?.rideId;
                if (!tripId || !prev || prev.tripId === tripId || prev.rideId === tripId) {
                    setStatus('online');
                    return null;
                }
                return prev;
            });
        };

        newSocket.on('RIDE_CANCELLED', onRideCancelled);

        return () => {
            newSocket.off('connect', onConnect);
            newSocket.off('NEW_RIDE_REQUEST', onNewRide);
            newSocket.off('RIDE_TAKEN', onRideTaken);
            newSocket.off('ride:incoming_request', onIncomingRequest);
            newSocket.off('RIDE_CANCELLED', onRideCancelled);
        };
    }, [status, user, currentDriver, realLocation]);

    // Sync driver location to socket
    useEffect(() => {
        if (socket && status !== 'offline' && realLocation && user) {
            socket.emit('driver:location_update', {
                userId: user.id,
                location: realLocation
            });
        }
    }, [socket, status, realLocation, user]);


    // --- Handlers ---
    const handleGoOnline = async () => {
        // Optimistic update for better UX
        setStatus('online');

        if (!user) return;
        try {
            const res = await api.put('/drivers/status', { status: 'online' });
            if (res.success) {
                // Emit socket event for real-time tracking
                if (socket) {
                    socket.emit('driver:online', {
                        userId: user.id,
                        location: realLocation || { lat: 17.4475, lng: 78.3755 }, // Fallback if location not ready
                        vehicleType: currentDriver?.vehicleType || 'standard'
                    });
                }
            } else {
                console.error("API failed to set online status", res.error);
            }
        } catch (err) {
            console.error("Failed to go online", err);
        }
    };

    const handleGoOffline = async () => {
        // Optimistic update
        setStatus('offline');
        setRide(null);

        if (!user) return;
        try {
            const res = await api.put('/drivers/status', { status: 'offline' });
            if (res.success) {
                // Emit socket event to remove from online map
                if (socket) {
                    socket.emit('driver:offline', { userId: user.id });
                }
            } else {
                console.error("API failed to set offline status", res.error);
            }
        } catch (err) {
            console.error("Failed to go offline", err);
        }
    };

    const handleAcceptRide = async () => {
        if (!ride || !user) return;

        // Robust ID selection: Check all possible fields
        const tripIdentifier = ride._id || ride.tripId || ride.rideId;

        if (!tripIdentifier) {
            console.error("[Dashboard] CRITICAL: No valid trip ID found in ride object", ride);
            alert("Error: Invalid ride data. Please refresh.");
            return;
        }

        try {
            console.log('[Dashboard] Accepting ride:', tripIdentifier);
            // Call API to persist acceptance
            const res = await api.post(`/trips/${tripIdentifier}/driver-accept`, {
                driverInfo: {
                    location: realLocation || { lat: 0, lng: 0 } // Fallback for type safety
                }
            });

            console.log('[Dashboard] Accept API response:', res);

            if (res && (res.status === 'DRIVER_ACCEPTED' || res.status === 'DRIVER_ON_THE_WAY')) {
                // Update the local ride object with the response, which contains full details
                setRide(res as any);

                // Emit socket event for immediate rider notification
                if (socket) {
                    socket.emit('trip:accepted', {
                        tripId: tripIdentifier,
                        driverId: user.id
                    });
                }

                // Force state update to trigger UI change
                setStatus('pickup_nav');
                console.log('[Dashboard] State updated to pickup_nav');
            } else {
                console.error("Failed to accept ride - invalid status in response", res);
                if (res?.error) alert(res.error);
                setStatus('online');
                setRide(null);
            }
        } catch (err: any) {
            console.error("Error accepting ride:", err);
            alert(err.message || "Failed to accept ride");
            setStatus('online');
            setRide(null);
        }
    };

    const handleRejectRide = () => {
        if (ride && user && socket) {
            // Notify backend that this driver rejected it, so it can find another one
            socket.emit('trip:rejected', {
                tripId: ride.tripId || ride.rideId,
                driverId: user.id
            });
        }
        setStatus('online');
        setRide(null);
    };

    const handleCancelRide = () => {
        // In a real app, this might involve an API call to cancel the active trip
        setStatus('online');
        setRide(null);
    };

    const handleDevSimulateRequest = () => {
        if (status !== 'online') {
            alert("Go online first!");
            return;
        }
        const mockRide = {
            tripId: "TRIP-" + Math.floor(Math.random() * 1000),
            rideId: "RID-" + Math.floor(Math.random() * 1000),
            rider: {
                id: "rider-001",
                name: "Rahul Sharma",
                rating: 4.8,
                profileImage: "https://randomuser.me/api/portraits/men/32.jpg",
                totalTrips: 42,
                phone: "+91 98765 43210"
            },
            pickup: {
                address: "Hitech City Metro Station, Hyderabad",
                name: "Hitech City Metro Station",
                lat: 17.4435,
                lng: 78.3772,
                distanceFromDriver: "0.8 km"
            },
            dropoff: {
                address: "Jubilee Hills Check Post, Hyderabad",
                name: "Jubilee Hills Check Post",
                lat: 17.4326,
                lng: 78.4071
            },
            fare: 285,
            distance: 5.2,
            duration: 18,
            paymentMethod: "cash" as const,
            rideType: "Ride Mini",
            vehicleType: "4w",
            vehicle: {
                type: "Sedan",
                model: "Honda City",
                // Inline SVG car ??? always loads, no CORS, no network needed
                // Real rides use the actual Cloudinary URL from rider's vehicle profile
                image: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 100'%3E%3Crect width='200' height='100' fill='%23f1f5f9'/%3E%3Cg transform='translate(20,20)'%3E%3Crect x='20' y='30' width='120' height='35' rx='6' fill='%2394a3b8'/%3E%3Crect x='35' y='15' width='80' height='30' rx='8' fill='%23cbd5e1'/%3E%3Ccircle cx='45' cy='68' r='12' fill='%2364748b'/%3E%3Ccircle cx='45' cy='68' r='6' fill='%23e2e8f0'/%3E%3Ccircle cx='115' cy='68' r='12' fill='%2364748b'/%3E%3Ccircle cx='115' cy='68' r='6' fill='%23e2e8f0'/%3E%3Crect x='38' y='18' width='35' height='22' rx='4' fill='%23bfdbfe' opacity='0.7'/%3E%3Crect x='77' y='18' width='35' height='22' rx='4' fill='%23bfdbfe' opacity='0.7'/%3E%3C/g%3E%3C/svg%3E",
                transmission: "Automatic"
            },
            notes: "I have luggage.",
            status: "REQUESTED",
            createdAt: new Date().toISOString()
        };
        setRide(mockRide);
        setStatus('request');
    };

    const handleConfirmArrival = async () => {
        if (!ride) return;
        setStatus('arrived_pickup');
    };

    const handleInitiateOtp = () => setStatus('otp_verification');
    const handleVerifyOtp = async (otp: string) => setStatus('in_progress');
    const handleCompleteTrip = async () => setStatus('completed');
    const handleCloseSummary = () => { setStatus('online'); setRide(null); };
    const handleContact = () => alert("Calling rider...");

    // Map Visibility Logic
    const isMapVisible = true; // Always visible in new layout

    // Determine Map Center
    const currentLoc = realLocation ? { lat: realLocation.lat, lng: realLocation.lng, name: realLocation.name } : DUMMY_DRIVER_LOC;

    // Map Driver Status to Map Visual Status
    const getMapStatus = (s: DriverStatus): any => {
        switch (s) {
            case 'offline':
            case 'online':
            case 'searching': return 'idle'; // State 1: Only Driver Icon
            case 'request': return 'incoming_request'; // State 2: Request (No Route, Just Points)
            case 'pickup_nav': return 'driver_en_route'; // State 4: En Route (Driver -> Pickup)
            case 'arrived_pickup': return 'driver_arrived'; // State 5: Arrived
            case 'otp_verification': return 'driver_arrived'; // State 6: OTP (Static at Pickup)
            case 'in_progress': return 'ride_in_progress'; // State 7: In Progress (Driver -> Dropoff Route)
            case 'arrived_destination': return 'arrived_dest'; // State 8: Arrived Dropoff
            case 'payment': return 'payment_pending'; // State 9: Payment (Static Destination)
            case 'completed': return 'idle'; // State 10: Complete (Reset)
            default: return 'idle';
        }
    };

    return (
        <div
            className="hidden md:block max-w-[1600px] mx-auto p-4 lg:p-6 h-[calc(100vh-64px)] overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-opacity duration-300"
            onMouseMove={(e) => {
                if (isResizingRef.current && containerRef.current) {
                    const container = containerRef.current.getBoundingClientRect();
                    const newLeftWidth = ((e.clientX - container.left) / container.width) * 100;
                    if (newLeftWidth > 20 && newLeftWidth < 60) {
                        setLeftPanelWidth(newLeftWidth);
                    }
                }
            }}
            onMouseUp={() => { isResizingRef.current = false; }}
            onMouseLeave={() => { isResizingRef.current = false; }}
        >

            <div
                ref={containerRef}
                className="bg-white dark:bg-slate-900 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-sm min-h-full flex flex-col"
            >
                {/* Onboarding Status Card */}
                <DriverOnboardingStatusCard
                    currentStep={onboardingStep}
                    isOnboardingCompleted={isOnboardingCompleted}
                    onAction={() => router.push('/driver/onboarding')}
                />

                {/* --- SPLIT VIEW AREA --- */}
                <div className="flex-1 flex overflow-hidden min-h-[450px] border-b border-slate-100 dark:border-slate-800">

                    {/* LEFT PANEL: RESIZABLE */}
                    <div
                        className="flex flex-col relative z-20 bg-white dark:bg-slate-900 overflow-hidden border-r border-slate-100 dark:border-slate-800"
                        style={{ width: `${leftPanelWidth}%`, minWidth: '320px' }}
                    >

                        {/* OFFLINE STATE (Use DriverOnlineIdle but with offline status if needed, or custom) */}
                        {status === 'offline' && (
                            <div className="h-full flex flex-col items-center justify-center p-6 text-center text-slate-400">
                                <div className="w-16 h-16 bg-slate-50 dark:bg-slate-800 rounded-full flex items-center justify-center mb-3">
                                    <MapPin size={24} className="opacity-20" />
                                </div>
                                <h3 className="text-sm font-bold text-slate-600 dark:text-slate-300">You are Offline</h3>
                                <p className="text-xs text-slate-400 mb-4">Go online to start receiving requests</p>
                                <Button onClick={handleGoOnline} size="sm" className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-500/20 shadow-lg">Go Online</Button>
                            </div>
                        )}

                        {/* ONLINE (IDLE) STATE - New Component */}
                        {status === 'online' && !ride && (
                            <div className="h-full">
                                <DriverOnlineIdle onGoOffline={handleGoOffline} />
                            </div>
                        )}

                        {/* INCOMING REQUEST - New Component */}
                        {status === 'request' && ride && (
                            <IncomingRequestPanel
                                key={ride.rideId}
                                ride={{
                                    ...ride,
                                    vehicle: ride.vehicle || { type: 'Standard' },
                                    pickup: {
                                        ...ride.pickup,
                                        distanceFromDriver: `${calculateDistance(realLocation?.lat || 0, realLocation?.lng || 0, ride.pickup.lat, ride.pickup.lng)} km`
                                    },
                                    createdAt: ride.createdAt || new Date().toISOString()
                                } as any}
                                onAccept={handleAcceptRide}
                                onDecline={handleRejectRide}
                            />
                        )}

                        {/* GOING TO PICKUP - New Component */}
                        {status === 'pickup_nav' && ride && (
                            <DriverGoingToPickup
                                ride={{
                                    rider: ride.rider,
                                    pickup: {
                                        ...ride.pickup,
                                        distanceFromDriver: `${calculateDistance(realLocation?.lat || 0, realLocation?.lng || 0, ride.pickup.lat, ride.pickup.lng)} km`
                                    },
                                    dropoff: ride.dropoff,
                                    fare: ride.fare,
                                    distance: ride.distance,
                                    vehicle: ride.driverInfo?.vehicle || ride.vehicle || {
                                        model: 'Standard',
                                        number: 'TS00XX0000',
                                        color: 'Silver'
                                    }
                                }}
                                onArrived={handleConfirmArrival}
                                onCall={handleContact}
                                onMessage={() => alert("Chat coming soon")}
                                onCancel={handleCancelRide}
                            />
                        )}

                        {/* ACTIVE TRIP - Unified Component (Only for post-arrival stages) */}
                        {['arrived_pickup', 'otp_verification', 'in_progress'].includes(status) && ride && (
                            <DriverActiveTrip
                                ride={ride}
                                status={status}
                                currentLocation={currentLoc}
                                onNavigate={() => window.open(`https://www.google.com/maps/dir/?api=1&destination=${status === 'in_progress' ? `${ride.dropoff.lat},${ride.dropoff.lng}` : `${ride.pickup.lat},${ride.pickup.lng}`}`, '_blank')}
                                onCall={handleContact}
                                onMessage={() => { }}
                                onCancel={handleCancelRide}
                                onArrive={handleConfirmArrival}
                                onStartRide={(otp: string) => handleVerifyOtp(otp)}
                                onCompleteRide={() => setStatus('arrived_destination')}
                                onHelp={() => alert("SOS Triggered")}
                            />
                        )}

                        {/* ARRIVED DESTINATION */}
                        {status === 'arrived_destination' && ride && (
                            <DriverArrivedDestination
                                ride={ride}
                                onProceedToPayment={() => setStatus('payment')}
                            />
                        )}

                        {/* PAYMENT CONFIRMATION */}
                        {status === 'payment' && ride && (
                            <DriverPaymentConfirmation
                                ride={ride}
                                onConfirm={() => setStatus('completed')}
                            />
                        )}

                        {/* RIDE COMPLETED */}
                        {status === 'completed' && (
                            <DriverRideCompleted
                                ride={ride}
                                onGoOnline={() => {
                                    setStatus('online');
                                    setRide(null);
                                }}
                            />
                        )}

                    </div>

                    {/* DRAGGABLE DIVIDER */}
                    <div
                        className="w-1 bg-slate-100 dark:bg-slate-800 hover:bg-emerald-500 cursor-col-resize transition-colors z-30 flex items-center justify-center group relative"
                        onMouseDown={() => { isResizingRef.current = true; }}
                    >
                        <div className="h-8 w-1 bg-slate-300 dark:bg-slate-600 rounded-full group-hover:bg-white transition-colors"></div>
                    </div>

                    {/* RIGHT PANEL: MAP */}
                    <div className="flex-1 relative bg-slate-100 dark:bg-slate-950 min-w-[30%]">
                        <MapContainer
                            startLocation={realLocation || DUMMY_DRIVER_LOC}
                            driverLocation={realLocation || DUMMY_DRIVER_LOC}
                            pickup={ride?.pickup}
                            dropoff={ride?.dropoff}
                            routeStatus={getMapStatus(status)}
                            className="h-full w-full"
                        />
                    </div>
                </div>

                {/* --- BOTTOM: OVERVIEW SECTION --- */}
                <div className="p-4 pt-0 bg-transparent">
                    <DriverOverviewSection
                        earnings={currentDriver?.earnings || { today: 0, week: 0 }}
                        trips={currentDriver?.totalTrips || 0}
                        hours={currentDriver?.statistics?.onlineHours || 0}
                        rating={currentDriver?.rating || 4.8}
                        recentRides={currentDriver?.recentRides}
                        busyArea={currentDriver?.busyArea || "Hitech City"}
                        chartData={performance as any}
                        acceptanceRate={performance?.stats?.acceptanceRate}
                        completionRate={performance?.stats?.completionRate}
                    />
                </div>

            </div>
        </div>
    );
}

DriverDashboard.getLayout = function getLayout(page: React.ReactElement) {
    return <DriverLayout disableScroll={true}>{page}</DriverLayout>;
};

export default DriverDashboard;
