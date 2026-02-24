
import { Request, Response } from 'express';
import { tripService } from '../services/tripService';
import User from '../models/User';
import DriverProfile from '../models/DriverProfile';
import Trip from '../models/Trip';
import Earning from '../models/Earning';
import Document from '../models/Document';
import mongoose from 'mongoose';
import { uploadDocument } from '../utils/cloudinaryUtils';
import Booking from '../models/Booking';

// Helper to get User ID
const getUserId = (req: Request): string | null => {
    return (req as any).user?.id || null;
};

export const getNearbyDrivers = async (req: Request, res: Response) => {
    try {
        const { lat, lng } = req.query;
        const location = {
            lat: parseFloat(lat as string) || 17.4435,
            lng: parseFloat(lng as string) || 78.3772
        };
        const drivers = await tripService.getNearbyDrivers(location);
        res.json({ drivers });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch nearby drivers' });
    }
};

export const getDriverProfile = async (req: Request, res: Response) => {
    try {
        const userId = getUserId(req);
        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const user = await User.findById(userId);
        if (!user || user.role !== 'DRIVER') {
            return res.status(404).json({ error: 'Driver not found' });
        }

        let driverProfile = await DriverProfile.findOne({ userId });

        if (!driverProfile) {
            // Auto-create if missing (e.g. legacy user or signup glitch)
            console.log(`[Driver] Creating profile for ${userId}`);
            try {
                driverProfile = await DriverProfile.create({
                    userId: user._id,
                    name: user.role === 'DRIVER' ? 'New Driver' : 'User',
                    experienceYears: 0,
                    transmissionExpertise: 'BOTH',
                    rating: 5.0,
                    totalRatings: 0,
                    isOnline: false,
                    joinedAt: new Date(),
                    documents: []
                });
            } catch (createError) {
                console.error("Failed to create driver profile:", createError);
                return res.status(500).json({ error: 'Failed to create driver profile' });
            }
        } else {
            // Safe populate
            try {
                await driverProfile.populate('documents');
            } catch (e) {
                console.error("Populate documents failed", e);
            }
        }

        // Calculate stats
        const totalTrips = await Trip.countDocuments({ driverId: userId, status: 'COMPLETED' });

        // Calculate earnings (Today, Week, Month)
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const startOfWeek = new Date();
        startOfWeek.setDate(today.getDate() - today.getDay());
        startOfWeek.setHours(0, 0, 0, 0);

        const startOfMonth = new Date();
        startOfMonth.setDate(1);
        startOfMonth.setHours(0, 0, 0, 0);

        const earningsToday = await Earning.aggregate([
            { $match: { driverId: user._id, date: { $gte: today } } },
            { $group: { _id: null, total: { $sum: '$amount' } } }
        ]);

        const earningsWeek = await Earning.aggregate([
            { $match: { driverId: user._id, date: { $gte: startOfWeek } } },
            { $group: { _id: null, total: { $sum: '$amount' } } }
        ]);

        const earningsMonth = await Earning.aggregate([
            { $match: { driverId: user._id, date: { $gte: startOfMonth } } },
            { $group: { _id: null, total: { $sum: '$amount' } } }
        ]);

        const recentRides = await Booking.find({ driverId: user._id })
            .populate('riderId', 'name profileImage rating')
            .sort({ startTime: -1 })
            .limit(3);

        const formattedRecentRides = recentRides.map(b => ({
            id: b.tripId || b._id.toString().substring(0, 8),
            time: new Date(b.startTime || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            from: b.startLocation.address,
            to: b.endLocation.address,
            fare: b.fare,
            status: b.status,
            riderName: (b.riderId as any)?.name || 'Guest',
            pickup: b.startLocation,
            dropoff: b.endLocation
        }));

        const response = {
            id: user._id,
            name: driverProfile.name,
            email: user.email,
            phone: user.phone,
            alternatePhone: (driverProfile as any).alternatePhone || '',
            profileImage: driverProfile.profileImage,
            address: (driverProfile as any).address || {
                street: '',
                city: 'Hyderabad',
                state: 'Telangana',
                pincode: '',
                country: 'India'
            },
            rating: driverProfile.rating || 5.0,
            totalRatings: driverProfile.totalRatings || 0,
            totalTrips,
            licenseNumber: '',
            experience: driverProfile.experienceYears?.toString() || '',
            transmissionExpertise: driverProfile.transmissionExpertise || 'BOTH',
            membershipType: (driverProfile as any).membershipType || 'standard',
            currentLocation: driverProfile.currentLocation?.coordinates
                ? { lat: driverProfile.currentLocation.coordinates[1], lng: driverProfile.currentLocation.coordinates[0] }
                : { lat: 17.4435, lng: 78.3772 },
            status: driverProfile.isOnline ? 'online' : 'offline',
            onboardingStatus: (driverProfile as any).onboardingStatus || 'PENDING',
            preferences: (driverProfile as any).preferences || { language: 'en', notifications: true, theme: 'dark' },
            earnings: {
                today: earningsToday[0]?.total || 0,
                week: earningsWeek[0]?.total || 0,
                month: earningsMonth[0]?.total || 0,
                total: user.walletBalance || 0
            },
            recentRides: formattedRecentRides,
            statistics: (driverProfile as any).statistics || {
                acceptanceRate: 98,
                completionRate: 95,
                cancellationRate: 2,
                onlineHours: 42
            },
            verification: {
                isVerified: user.isVerified || false,
                documentsSubmitted: (driverProfile.documents?.length || 0) > 0,
                onboardingStatus: (driverProfile as any).onboardingStatus || 'PENDING',
                profileComplete: (driverProfile as any).onboardingStatus === 'VERIFIED' ? 100 : 80
            },
            city: (driverProfile as any).address?.city || 'Hyderabad',
            documents: {
                drivingLicense: {
                    status: (driverProfile.documents as any[])?.find(d => d.type === 'DL')?.status || 'pending',
                    expiryDate: (driverProfile.documents as any[])?.find(d => d.type === 'DL')?.expiryDate || ''
                },
                pcc: {
                    status: (driverProfile.documents as any[])?.find(d => d.type === 'PCC')?.status || 'pending',
                    expiryDate: (driverProfile.documents as any[])?.find(d => d.type === 'PCC')?.expiryDate || ''
                }
            },
            joinedDate: driverProfile.joinedAt,
            bankDetails: driverProfile.bankDetails || {
                accountHolderName: driverProfile.name,
                accountNumber: '',
                bankName: '',
                ifscCode: '',
                branch: ''
            },
            emergencyContact: driverProfile.emergencyContact || {
                name: '',
                phone: '',
                relationship: ''
            }
        };


        res.json({ success: true, data: response });
    } catch (error) {
        console.error('Error fetching driver profile:', error);
        res.status(500).json({ error: 'Failed to fetch driver profile' });
    }
};



export const getTripHistory = async (req: Request, res: Response) => {
    try {
        const userId = getUserId(req);
        if (!userId) return res.status(401).json({ error: 'Unauthorized' });


        const bookings = await Booking.find({ driverId: userId })
            .populate('riderId', 'name profileImage rating')
            .sort({ startTime: -1 });

        const formattedHistory = bookings.map(b => {
            const dateObj = new Date(b.startTime || Date.now());
            return {
                id: b.tripId || b._id.toString().substring(0, 8),
                riderId: b.riderId?._id || '',
                riderName: (b.riderId as any)?.name || 'Guest User',
                riderAvatar: (b.riderId as any)?.profileImage || '',
                pickup: b.startLocation.address,
                dropoff: b.endLocation.address,
                date: dateObj.toISOString().split('T')[0],
                time: dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                fare: b.fare,
                fareBreakdown: {
                    base: Math.round(b.fare * 0.2),
                    distance: Math.round(b.fare * 0.7),
                    platformFee: Math.round(b.fare * 0.1),
                    tips: 0
                },
                distance: `${b.distance} km`,
                duration: `${b.duration} mins`,
                status: b.status === 'COMPLETED' ? 'COMPLETED' : 'CANCELLED',
                category: 'Comfort', // Default
                riderRating: (b.riderId as any)?.rating || 5.0,
                paymentMethod: b.paymentMethod.toUpperCase()
            };
        });

        res.json({ success: true, data: formattedHistory });
    } catch (error) {
        console.error('History Error:', error);
        res.status(500).json({ error: 'Failed to fetch trip history' });
    }
};

export const getDriverStatus = async (req: Request, res: Response) => {
    try {
        const userId = getUserId(req);
        if (!userId) return res.status(401).json({ error: 'Unauthorized' });

        const profile = await DriverProfile.findOne({ userId });
        res.json({ success: true, data: { isOnline: profile?.isOnline || false } });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch driver status' });
    }
};

// Update Driver Location
export const updateDriverLocation = async (req: Request, res: Response) => {
    try {
        const userId = getUserId(req);
        const { lat, lng, heading } = req.body;

        if (!userId) return res.status(401).json({ error: 'Unauthorized' });

        const profile = await DriverProfile.findOneAndUpdate(
            { userId },
            {
                $set: {
                    'currentLocation.coordinates': [lng, lat],
                    'currentLocation.heading': heading,
                    'currentLocation.updatedAt': new Date()
                }
            },
            { new: true }
        );

        if (!profile) return res.status(404).json({ error: 'Driver profile not found' });

        // Emit socket event for real-time tracking (optional if handled separately)
        // const io = req.app.get('io');
        // if (io) io.emit('DRIVER_LOCATION_UPDATE', { driverId: profile._id, location: { lat, lng, heading } });

        res.json({ success: true, data: profile.currentLocation });

    } catch (error) {
        console.error('Update Location Error:', error);
        res.status(500).json({ error: 'Failed to update location' });
    }
};

export const updateDriverStatus = async (req: Request, res: Response) => {
    try {
        const userId = getUserId(req);
        if (!userId) return res.status(401).json({ error: 'Unauthorized' });

        const { isOnline, status } = req.body;
        const onlineStatus = isOnline !== undefined ? isOnline : (status === 'online');

        // Update DriverProfile
        await DriverProfile.findOneAndUpdate({ userId }, { isOnline: onlineStatus });

        // CRITICAL: Update User model too, as tripService.getNearbyDrivers queries User
        await User.findByIdAndUpdate(userId, { isOnline: onlineStatus });

        res.json({ success: true, message: `Status updated to ${onlineStatus ? 'online' : 'offline'}` });
    } catch (error) {
        console.error("Update Driver Status Error:", error);
        res.status(500).json({ error: 'Failed to update driver status' });
    }
};

export const uploadDriverDocument = async (req: Request, res: Response) => {
    try {
        const userId = getUserId(req);
        if (!userId) return res.status(401).json({ error: 'Unauthorized' });

        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }

        // Fetch user for name
        const user = await User.findById(userId);
        if (!user) return res.status(401).json({ error: 'User not found' });

        const { type = 'OTHER' } = req.body;

        // Upload to Cloudinary with structured path
        const fileUrl = await uploadDocument(
            req.file.buffer,
            { name: user.name, role: 'DRIVER' },
            type as any
        );

        // Create document record
        const doc = await Document.create({
            ownerType: 'DRIVER',
            ownerId: userId,
            type: type,
            url: fileUrl,
            status: 'PENDING'
        });

        // Update Driver Profile
        await DriverProfile.findOneAndUpdate(
            { userId },
            { $push: { documents: doc._id } }
        );

        res.json({ success: true, message: 'Document uploaded successfully', data: { url: fileUrl, document: doc } });
    } catch (error) {
        console.error("Upload Driver Doc Error", error);
        res.status(500).json({ error: 'Failed to upload document' });
    }
};

// Update Driver Profile (Detailed)
export const updateDriverProfile = async (req: Request, res: Response) => {
    try {
        const userId = getUserId(req);
        if (!userId) return res.status(401).json({ error: 'Unauthorized' });

        const updates = req.body;
        const profile = await DriverProfile.findOne({ userId });

        if (!profile) return res.status(404).json({ error: 'Profile not found' });

        // Handle specific nested updates if they exist in the request
        if (updates.address) profile.address = { ...profile.address as any, ...updates.address };
        if (updates.bankDetails) profile.bankDetails = { ...profile.bankDetails as any, ...updates.bankDetails };
        if (updates.emergencyContact) profile.emergencyContact = { ...profile.emergencyContact as any, ...updates.emergencyContact };
        if (updates.membershipType) profile.membershipType = updates.membershipType;
        if (updates.preferences) profile.preferences = { ...profile.preferences as any, ...updates.preferences };

        // Handle top-level fields
        if (updates.name) profile.name = updates.name;
        if (updates.profileImage) profile.profileImage = updates.profileImage;
        if (updates.experienceYears !== undefined) profile.experienceYears = updates.experienceYears;

        await profile.save();

        // Sync with User model if needed
        if (updates.name || updates.email || updates.phone) {
            await User.findByIdAndUpdate(userId, {
                $set: {
                    ...(updates.name && { name: updates.name }),
                    ...(updates.email && { email: updates.email }),
                    ...(updates.phone && { phone: updates.phone })
                }
            });
        }

        res.json({ success: true, message: 'Profile updated successfully', data: profile });
    } catch (error) {
        console.error("Update Profile Error:", error);
        res.status(500).json({ error: 'Failed to update profile' });
    }
};

// Get Driver Performance Stats (Charts)
export const getDriverPerformance = async (req: Request, res: Response) => {
    try {
        const userId = getUserId(req);
        if (!userId) return res.status(401).json({ error: 'Unauthorized' });

        const driverId = new mongoose.Types.ObjectId(userId);
        const { period = 'week' } = req.query;

        // 1. Get Driver Stats from Profile
        const profile = await DriverProfile.findOne({ userId });
        const stats = (profile as any)?.statistics || {
            acceptanceRate: 98,
            completionRate: 95,
            cancellationRate: 2,
            onlineHours: 42
        };

        // 2. Fetch Earnings & Trips Data (Real aggregation)
        let earningsData: any[] = [];
        let tripsData: any[] = [];

        const now = new Date();
        const todayStart = new Date(now.setHours(0, 0, 0, 0));

        if (period === 'today' || period === 'day') {
            const aggregate = await Earning.aggregate([
                { $match: { driverId, date: { $gte: todayStart } } },
                {
                    $group: {
                        _id: { $hour: '$date' },
                        amount: { $sum: '$amount' }
                    }
                },
                { $sort: { _id: 1 } }
            ]);

            const buckets = [6, 9, 12, 15, 18, 21];
            earningsData = buckets.map(hour => {
                const label = hour === 12 ? '12pm' : hour > 12 ? `${hour - 12}pm` : `${hour}am`;
                const record = aggregate.find(a => a._id >= hour && a._id < hour + 3);
                return { time: label, amount: record ? record.amount : 0 };
            });
        } else {
            // Default: Last 7 Days
            const weekStart = new Date();
            weekStart.setDate(weekStart.getDate() - 7);
            weekStart.setHours(0, 0, 0, 0);

            const [earningsAgg, tripsAgg] = await Promise.all([
                Earning.aggregate([
                    { $match: { driverId, date: { $gte: weekStart } } },
                    { $group: { _id: { $dayOfWeek: '$date' }, amount: { $sum: '$amount' } } }
                ]),
                Booking.aggregate([
                    { $match: { driverId, startTime: { $gte: weekStart } } },
                    { $group: { _id: { $dayOfWeek: '$startTime' }, trips: { $sum: 1 } } }
                ])
            ]);

            const daysShort = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
            const daysFull = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

            earningsData = daysFull.map((day, i) => {
                const record = earningsAgg.find(a => a._id === (i + 1));
                return { time: day, amount: record ? record.amount : 0 };
            });

            tripsData = daysShort.map((day, i) => {
                const record = tripsAgg.find(a => a._id === (i + 1));
                return { day, trips: record ? record.trips : 0 };
            });
        }

        res.json({
            success: true,
            data: {
                earnings: earningsData,
                trips: tripsData.length > 0 ? tripsData : [
                    { day: 'M', trips: 0 }, { day: 'T', trips: 0 }, { day: 'W', trips: 0 },
                    { day: 'T', trips: 0 }, { day: 'F', trips: 0 }, { day: 'S', trips: 0 }, { day: 'S', trips: 0 }
                ],
                stats: {
                    acceptanceRate: stats.acceptanceRate,
                    completionRate: stats.completionRate,
                    rating: profile?.rating || 5.0
                }
            }
        });
    } catch (error) {
        console.error('Performance Error:', error);
        res.status(500).json({ error: 'Failed to fetch performance data' });
    }
};


