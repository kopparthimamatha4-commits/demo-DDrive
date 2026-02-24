import React, { useState, useEffect } from 'react';
import { DriverLayout } from '@/components/driver/layout/DriverLayout';
import {
    MapPin, Calendar, Clock, Star, User, Search, Eye, Download, Filter, MapPinned,
    Wallet, CheckCircle, XCircle
} from 'lucide-react';
import { api } from '@/services/api';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

interface Trip {
    id: string;
    date: string;
    time: string;
    pickup: string;
    dropoff: string;
    distance: string;
    duration: string;
    fare: number;
    status: 'completed' | 'cancelled';
    rating?: number;
    passenger: {
        name: string;
        phone: string;
    };
    paymentMethod: string;
}

const StatCard: React.FC<{
    label: string;
    value: string | number;
    icon: any;
    color: 'emerald' | 'blue' | 'purple' | 'yellow' | 'red';
}> = ({ label, value, icon: Icon, color }) => {
    const bgClasses = {
        emerald: 'bg-emerald-50/50 dark:bg-emerald-900/10 border-emerald-100 dark:border-emerald-800/20',
        blue: 'bg-blue-50/50 dark:bg-blue-900/10 border-blue-100 dark:border-blue-800/20',
        purple: 'bg-purple-50/50 dark:bg-purple-900/10 border-purple-100 dark:border-purple-800/20',
        yellow: 'bg-yellow-50/50 dark:bg-yellow-900/10 border-yellow-100 dark:border-yellow-800/20',
        red: 'bg-red-50/50 dark:bg-red-900/10 border-red-100 dark:border-red-800/20',
    };

    const iconColorClasses = {
        emerald: 'text-emerald-600 dark:text-emerald-400',
        blue: 'text-blue-600 dark:text-blue-400',
        purple: 'text-purple-600 dark:text-purple-400',
        yellow: 'text-yellow-600 dark:text-yellow-400',
        red: 'text-red-600 dark:text-red-400',
    };

    return (
        <div className={`relative overflow-hidden p-4 rounded-xl border ${bgClasses[color]}`}>
            <div className={`absolute -right-6 -bottom-6 opacity-[0.05] ${iconColorClasses[color]}`}>
                <Icon size={80} strokeWidth={1} />
            </div>

            <div className="relative z-10 flex items-center gap-4">
                <div className={`w-10 h-10 rounded-lg bg-white/60 dark:bg-white/5 flex items-center justify-center shadow-sm ${iconColorClasses[color]}`}>
                    <Icon size={20} />
                </div>
                <div>
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-0.5">{label}</p>
                    <p className="text-lg font-bold text-slate-900 dark:text-white">{value}</p>
                </div>
            </div>
        </div>
    );
};

export default function TripHistory() {
    const [trips, setTrips] = useState<Trip[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<'all' | 'completed' | 'cancelled'>('all');
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        fetchTripHistory();
    }, []);

    const fetchTripHistory = async () => {
        try {
            const data = await api.get('/drivers/trips/DRV-001/history');
            if (data.success) {
                setTrips(data.data);
            }
        } catch (error) {
            console.error('Failed to fetch trip history:', error);
            setTrips(getDummyTrips());
        } finally {
            setLoading(false);
        }
    };

    const getDummyTrips = (): Trip[] => [
        {
            id: 'TRP-1234',
            date: new Date().toISOString(),
            time: '09:30 AM',
            pickup: 'Hitech City, Hyderabad',
            dropoff: 'Jubilee Hills, Hyderabad',
            distance: '8.5 km',
            duration: '22 min',
            fare: 285,
            status: 'completed',
            rating: 5,
            passenger: { name: 'Rajesh Kumar', phone: '+91 98765 43210' },
            paymentMethod: 'Cash'
        },
        {
            id: 'TRP-1233',
            date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
            time: '02:15 PM',
            pickup: 'Banjara Hills, Hyderabad',
            dropoff: 'Gachibowli, Hyderabad',
            distance: '12.3 km',
            duration: '35 min',
            fare: 420,
            status: 'completed',
            rating: 4,
            passenger: { name: 'Priya Sharma', phone: '+91 98765 43211' },
            paymentMethod: 'UPI'
        },
        {
            id: 'TRP-1232',
            date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
            time: '06:45 PM',
            pickup: 'Secunderabad Railway Station',
            dropoff: 'Kondapur, Hyderabad',
            distance: '15.7 km',
            duration: '42 min',
            fare: 550,
            status: 'completed',
            rating: 5,
            passenger: { name: 'Amit Patel', phone: '+91 98765 43212' },
            paymentMethod: 'Card'
        },
        {
            id: 'TRP-1231',
            date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
            time: '11:20 AM',
            pickup: 'Madhapur, Hyderabad',
            dropoff: 'Kukatpally, Hyderabad',
            distance: '10.2 km',
            duration: '28 min',
            fare: 350,
            status: 'cancelled',
            passenger: { name: 'Sneha Reddy', phone: '+91 98765 43213' },
            paymentMethod: 'Cash'
        },
        {
            id: 'TRP-1230',
            date: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
            time: '08:00 AM',
            pickup: 'Begumpet, Hyderabad',
            dropoff: 'Shamshabad Airport, Hyderabad',
            distance: '28.5 km',
            duration: '55 min',
            fare: 850,
            status: 'completed',
            rating: 5,
            passenger: { name: 'Vikram Singh', phone: '+91 98765 43214' },
            paymentMethod: 'UPI'
        },
        {
            id: 'TRP-1229',
            date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
            time: '03:30 PM',
            pickup: 'Ameerpet, Hyderabad',
            dropoff: 'LB Nagar, Hyderabad',
            distance: '18.4 km',
            duration: '48 min',
            fare: 620,
            status: 'completed',
            rating: 4,
            passenger: { name: 'Deepak Verma', phone: '+91 98765 43215' },
            paymentMethod: 'Cash'
        },
        {
            id: 'TRP-1228',
            date: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
            time: '07:15 PM',
            pickup: 'Dilsukhnagar, Hyderabad',
            dropoff: 'Miyapur, Hyderabad',
            distance: '22.1 km',
            duration: '52 min',
            fare: 720,
            status: 'completed',
            rating: 5,
            passenger: { name: 'Anita Desai', phone: '+91 98765 43216' },
            paymentMethod: 'Card'
        },
        {
            id: 'TRP-1227',
            date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
            time: '10:45 AM',
            pickup: 'Uppal, Hyderabad',
            dropoff: 'Financial District, Hyderabad',
            distance: '16.8 km',
            duration: '40 min',
            fare: 580,
            status: 'completed',
            rating: 4,
            passenger: { name: 'Rahul Mehta', phone: '+91 98765 43217' },
            paymentMethod: 'UPI'
        }
    ];

    const handleViewDetails = (tripId: string) => {
        window.location.href = `/driver/trips/${tripId}`;
    };

    const handleDownloadInvoice = (tripId: string) => {
        console.log('=== PDF DOWNLOAD STARTED ===');
        console.log('Trip ID:', tripId);

        try {
            const trip = trips.find(t => t.id === tripId);
            if (!trip) {
                console.error('Trip not found:', tripId);
                alert('Trip not found');
                return;
            }

            console.log('Trip found:', trip);
            alert('Creating PDF for trip: ' + trip.id);

            // Create new PDF document
            console.log('Initializing jsPDF...');
            const doc = new jsPDF();
            console.log('jsPDF initialized successfully');

            // Add simple content
            doc.setFontSize(20);
            doc.text('D-DRIVE INVOICE', 105, 20, { align: 'center' });

            doc.setFontSize(12);
            doc.text(`Invoice #: ${trip.id}`, 20, 40);
            doc.text(`Date: ${trip.date}`, 20, 50);
            doc.text(`Time: ${trip.time}`, 20, 60);

            doc.text(`Passenger: ${trip.passenger.name}`, 20, 80);
            doc.text(`Phone: ${trip.passenger.phone}`, 20, 90);

            doc.text(`Pickup: ${trip.pickup}`, 20, 110);
            doc.text(`Drop-off: ${trip.dropoff}`, 20, 120);

            doc.text(`Distance: ${trip.distance}`, 20, 140);
            doc.text(`Duration: ${trip.duration}`, 20, 150);
            doc.text(`Payment: ${trip.paymentMethod}`, 20, 160);

            doc.setFontSize(16);
            doc.text(`Total Fare: ₹${trip.fare}`, 20, 180);

            // Set document properties
            doc.setProperties({
                title: `Invoice - ${trip.id}`,
                subject: 'Trip Invoice',
                author: 'D-Drive',
                keywords: 'invoice, trip, receipt',
                creator: 'D-Drive'
            });

            // Colors
            const primaryColor: [number, number, number] = [16, 185, 129]; // Emerald
            const darkGray: [number, number, number] = [51, 51, 51];
            const lightGray: [number, number, number] = [102, 102, 102];
            const bgGray: [number, number, number] = [249, 250, 251];

            // Header - Company Name
            doc.setFillColor(...primaryColor);
            doc.rect(0, 0, 210, 35, 'F');
            doc.setTextColor(255, 255, 255);
            doc.setFontSize(28);
            doc.setFont('helvetica', 'bold');
            doc.text('D-DRIVE', 20, 20);
            doc.setFontSize(11);
            doc.setFont('helvetica', 'normal');
            doc.text('Trip Invoice & Receipt', 20, 28);

            // Reset text color
            doc.setTextColor(...darkGray);

            // Invoice Details Section
            let yPos = 50;
            doc.setFontSize(10);
            doc.setFont('helvetica', 'bold');
            doc.setTextColor(...lightGray);
            doc.text('INVOICE DETAILS', 20, yPos);

            yPos += 7;
            doc.setFont('helvetica', 'normal');
            doc.setTextColor(...darkGray);
            doc.setFontSize(9);
            doc.text(`Invoice #: ${trip.id}`, 20, yPos);
            yPos += 5;
            doc.text(`Date: ${new Date(trip.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}`, 20, yPos);
            yPos += 5;
            doc.text(`Time: ${trip.time}`, 20, yPos);
            yPos += 5;

            // Status badge
            const statusText = trip.status.toUpperCase();
            const statusColor: [number, number, number] = trip.status === 'completed' ? [209, 250, 229] : [254, 226, 226];
            const statusTextColor: [number, number, number] = trip.status === 'completed' ? [6, 95, 70] : [153, 27, 27];
            doc.setFillColor(...statusColor);
            doc.roundedRect(20, yPos - 3, 25, 6, 1, 1, 'F');
            doc.setTextColor(...statusTextColor);
            doc.setFontSize(7);
            doc.setFont('helvetica', 'bold');
            doc.text(statusText, 22, yPos + 1);

            // Passenger Details (Right side)
            yPos = 50;
            doc.setFont('helvetica', 'bold');
            doc.setTextColor(...lightGray);
            doc.setFontSize(10);
            doc.text('PASSENGER DETAILS', 190, yPos, { align: 'right' });

            yPos += 7;
            doc.setFont('helvetica', 'bold');
            doc.setTextColor(...darkGray);
            doc.setFontSize(9);
            doc.text(trip.passenger.name, 190, yPos, { align: 'right' });
            yPos += 5;
            doc.setFont('helvetica', 'normal');
            doc.text(trip.passenger.phone, 190, yPos, { align: 'right' });
            if (trip.rating) {
                yPos += 5;
                doc.text(`Rating: ${'★'.repeat(trip.rating)}${'☆'.repeat(5 - trip.rating)}`, 190, yPos, { align: 'right' });
            }

            // Trip Details Section
            yPos = 85;
            doc.setFillColor(...bgGray);
            doc.roundedRect(20, yPos, 170, 50, 2, 2, 'F');

            yPos += 8;
            doc.setFont('helvetica', 'bold');
            doc.setTextColor(...darkGray);
            doc.setFontSize(11);
            doc.text('Trip Details', 25, yPos);

            // Pickup Location
            yPos += 8;
            doc.setFillColor(...primaryColor);
            doc.circle(25, yPos - 1, 2, 'F');
            doc.setFontSize(7);
            doc.setFont('helvetica', 'bold');
            doc.setTextColor(...lightGray);
            doc.text('PICKUP LOCATION', 30, yPos);
            yPos += 4;
            doc.setFontSize(9);
            doc.setFont('helvetica', 'normal');
            doc.setTextColor(...darkGray);
            const pickupLines = doc.splitTextToSize(trip.pickup, 155);
            doc.text(pickupLines, 30, yPos);
            yPos += pickupLines.length * 4;

            // Connection line
            doc.setDrawColor(209, 213, 219);
            doc.setLineWidth(0.5);
            doc.line(25, yPos, 25, yPos + 3);
            yPos += 5;

            // Dropoff Location
            doc.setFillColor(239, 68, 68);
            doc.circle(25, yPos - 1, 2, 'F');
            doc.setFontSize(7);
            doc.setFont('helvetica', 'bold');
            doc.setTextColor(...lightGray);
            doc.text('DROP-OFF LOCATION', 30, yPos);
            yPos += 4;
            doc.setFontSize(9);
            doc.setFont('helvetica', 'normal');
            doc.setTextColor(...darkGray);
            const dropoffLines = doc.splitTextToSize(trip.dropoff, 155);
            doc.text(dropoffLines, 30, yPos);
            yPos += dropoffLines.length * 4 + 5;

            // Trip Stats
            const statsY = yPos;
            doc.setFontSize(7);
            doc.setFont('helvetica', 'bold');
            doc.setTextColor(...lightGray);
            doc.text('DISTANCE', 25, statsY);
            doc.text('DURATION', 85, statsY);
            doc.text('PAYMENT', 145, statsY);

            doc.setFontSize(9);
            doc.setFont('helvetica', 'normal');
            doc.setTextColor(...darkGray);
            doc.text(trip.distance, 25, statsY + 4);
            doc.text(trip.duration, 85, statsY + 4);
            doc.text(trip.paymentMethod, 145, statsY + 4);

            // Fare Breakdown Table
            yPos = statsY + 15;
            const fareData = [
                ['Base Fare', `₹${Math.floor(trip.fare * 0.175)}`],
                [`Distance Charge (${trip.distance})`, `₹${Math.floor(trip.fare * 0.60)}`],
                [`Time Charge (${trip.duration})`, `₹${Math.floor(trip.fare * 0.155)}`],
                ['Service Fee', `₹${Math.floor(trip.fare * 0.07)}`]
            ];

            autoTable(doc, {
                startY: yPos,
                head: [['Description', 'Amount']],
                body: fareData,
                foot: [['Total Fare', `₹${trip.fare}`]],
                theme: 'plain',
                styles: {
                    fontSize: 9,
                    cellPadding: 5,
                },
                headStyles: {
                    fillColor: bgGray,
                    textColor: lightGray,
                    fontStyle: 'bold',
                    fontSize: 8,
                },
                footStyles: {
                    fillColor: bgGray,
                    textColor: primaryColor,
                    fontStyle: 'bold',
                    fontSize: 11,
                },
                columnStyles: {
                    0: { cellWidth: 130 },
                    1: { cellWidth: 40, halign: 'right' }
                },
                margin: { left: 20, right: 20 }
            });

            // Footer
            const finalY = (doc as any).lastAutoTable.finalY + 15;
            doc.setDrawColor(...lightGray);
            doc.setLineWidth(0.3);
            doc.line(20, finalY, 190, finalY);

            doc.setFontSize(9);
            doc.setFont('helvetica', 'bold');
            doc.setTextColor(...darkGray);
            doc.text('Thank you for choosing D-Drive!', 105, finalY + 8, { align: 'center' });

            doc.setFontSize(8);
            doc.setFont('helvetica', 'normal');
            doc.setTextColor(...lightGray);
            doc.text('For support, contact us at support@ddrive.com or call +91 1800-123-4567', 105, finalY + 14, { align: 'center' });
            doc.text('This is a computer-generated invoice and does not require a signature.', 105, finalY + 19, { align: 'center' });

            // Save the PDF
            const filename = `Invoice_${trip.id}.pdf`;
            console.log('Saving PDF as:', filename);
            doc.save(filename);
            console.log('=== PDF DOWNLOAD COMPLETED ===');
            alert('✅ PDF Downloaded Successfully! Check your Downloads folder for: ' + filename);

        } catch (error) {
            console.error('=== PDF DOWNLOAD ERROR ===');
            console.error('Error details:', error);
            const errorMsg = error instanceof Error ? error.message : String(error);
            alert(`❌ Failed to generate PDF: ${errorMsg}`);
        }
    };

    const handleDownloadFullHistory = () => {
        if (trips.length === 0) {
            alert('No trip records found to export.');
            return;
        }
        try {
            const doc = new jsPDF();
            doc.setFontSize(18);
            doc.text('D-DRIVE TRIP HISTORY', 105, 15, { align: 'center' });

            const tableData = trips.map(t => [
                t.id,
                new Date(t.date).toLocaleDateString(),
                t.passenger.name,
                t.pickup.substring(0, 20) + '...',
                t.fare.toFixed(2),
                t.status.toUpperCase()
            ]);

            autoTable(doc, {
                startY: 25,
                head: [['ID', 'Date', 'Passenger', 'Pickup', 'Fare', 'Status']],
                body: tableData,
                headStyles: { fillColor: [15, 23, 42] }
            });

            doc.save('D-Drive_Full_Trip_History.pdf');
            alert('History report downloaded successfully!');
        } catch (error) {
            console.error('History Export Error:', error);
            alert('Failed to export history.');
        }
    };

    const filteredTrips = trips.filter(trip => {
        if (filter === 'completed' && trip.status !== 'completed') return false;
        if (filter === 'cancelled' && trip.status !== 'cancelled') return false;
        if (searchQuery && !trip.id.toLowerCase().includes(searchQuery.toLowerCase()) &&
            !trip.pickup.toLowerCase().includes(searchQuery.toLowerCase()) &&
            !trip.dropoff.toLowerCase().includes(searchQuery.toLowerCase())) {
            return false;
        }
        return true;
    });

    const totalEarnings = filteredTrips.filter(t => t.status === 'completed').reduce((sum, trip) => sum + trip.fare, 0);
    const completedTrips = filteredTrips.filter(t => t.status === 'completed').length;
    const cancelledTrips = filteredTrips.filter(t => t.status === 'cancelled').length;
    const avgRating = filteredTrips.filter(t => t.rating).reduce((sum, t) => sum + (t.rating || 0), 0) / filteredTrips.filter(t => t.rating).length || 0;

    if (loading) {
        return (
            <div className="h-full flex items-center justify-center bg-slate-50 dark:bg-slate-950">
                <div className="text-center">
                    <div className="w-12 h-12 border-3 border-emerald-200 dark:border-emerald-700 border-t-emerald-600 rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-slate-600 dark:text-slate-400 text-sm">Loading trip history...</p>
                </div>
            </div>
        );
    }

    return (
        <>
            <div className="h-full overflow-y-auto bg-slate-50 dark:bg-slate-950">
                {/* Header */}
                <div className="p-5 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between">
                    <div>
                        <h1 className="text-xl font-bold text-slate-900 dark:text-white">Trip History</h1>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                            View and manage all your completed trips
                        </p>
                    </div>
                </div>

                <div className="max-w-7xl mx-auto p-5">
                    {/* Single Encompassing Card */}
                    <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 relative overflow-hidden">
                        {/* Blob in Background */}
                        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>

                        {/* Stats Section */}
                        <div className="p-6 border-b border-slate-100 dark:border-slate-800 relative z-10">
                            <h2 className="text-sm font-semibold text-slate-900 dark:text-white mb-4">Overview</h2>
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                <StatCard
                                    label="Total Earnings"
                                    value={`₹${totalEarnings}`}
                                    icon={Wallet}
                                    color="emerald"
                                />
                                <StatCard
                                    label="Completed Trips"
                                    value={completedTrips}
                                    icon={CheckCircle}
                                    color="blue"
                                />
                                <StatCard
                                    label="Cancelled Trips"
                                    value={cancelledTrips}
                                    icon={XCircle}
                                    color="red"
                                />
                                <StatCard
                                    label="Average Rating"
                                    value={avgRating.toFixed(1)}
                                    icon={Star}
                                    color="yellow"
                                />
                            </div>
                        </div>

                        {/* Filters Section */}
                        <div className="p-6 border-b border-slate-100 dark:border-slate-800 relative z-10">
                            <h2 className="text-sm font-semibold text-slate-900 dark:text-white mb-4">Filters</h2>
                            <div className="flex flex-col md:flex-row gap-3">
                                {/* Search */}
                                <div className="flex-1">
                                    <div className="relative">
                                        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                                        <input
                                            type="text"
                                            placeholder="Search by trip ID or location..."
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                            className="w-full pl-9 pr-3 py-2 text-sm rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-emerald-800"
                                        />
                                    </div>
                                </div>

                                {/* Status Filter */}
                                <div className="flex gap-1 bg-slate-100 dark:bg-slate-800 rounded p-1">
                                    {['all', 'completed', 'cancelled'].map((f) => (
                                        <button
                                            key={f}
                                            onClick={() => setFilter(f as any)}
                                            className={`px-3 py-1.5 rounded text-xs font-medium transition-colors ${filter === f
                                                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white'
                                                : 'text-slate-600 dark:text-slate-400'
                                                }`}
                                        >
                                            {f.charAt(0).toUpperCase() + f.slice(1)}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Trips List Section */}
                        <div className="p-6 relative z-10">
                            <h2 className="text-sm font-semibold text-slate-900 dark:text-white mb-4">All Trips</h2>
                            {filteredTrips.length === 0 ? (
                                <div className="text-center py-12">
                                    <MapPin size={48} className="mx-auto mb-4 text-slate-300 dark:text-slate-700" />
                                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-1">No trips found</h3>
                                    <p className="text-xs text-slate-500 dark:text-slate-400">
                                        {searchQuery || filter !== 'all'
                                            ? 'Try adjusting your filters'
                                            : 'Your trip history will appear here'}
                                    </p>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {filteredTrips.map((trip) => (
                                        <div
                                            key={trip.id}
                                            onClick={() => handleViewDetails(trip.id)}
                                            className="p-4 rounded border border-slate-100 dark:border-slate-800 hover:bg-emerald-50/50 dark:hover:bg-emerald-900/10 hover:border-emerald-200 dark:hover:border-emerald-800 transition-all cursor-pointer bg-white dark:bg-slate-900 bg-opacity-50 dark:bg-opacity-50"
                                        >
                                            <div className="flex items-start justify-between mb-3">
                                                <div>
                                                    <div className="flex items-center gap-2 mb-1">
                                                        <p className="text-sm font-semibold text-slate-900 dark:text-white">{trip.id}</p>
                                                        <span className={`px-2 py-0.5 rounded text-xs font-medium ${trip.status === 'completed'
                                                            ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400'
                                                            : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400'
                                                            }`}>
                                                            {trip.status}
                                                        </span>
                                                    </div>
                                                    <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                                                        <span className="flex items-center gap-1">
                                                            <Calendar size={10} />
                                                            {new Date(trip.date).toLocaleDateString()}
                                                        </span>
                                                        <span>•</span>
                                                        <span className="flex items-center gap-1">
                                                            <Clock size={10} />
                                                            {trip.time}
                                                        </span>
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                    <p className="text-lg font-bold text-emerald-800 dark:text-emerald-700">₹{trip.fare}</p>
                                                    {trip.rating && (
                                                        <div className="flex items-center gap-1 text-yellow-600 dark:text-yellow-500 text-xs mt-1">
                                                            <Star size={10} fill="currentColor" />
                                                            <span>{trip.rating}.0</span>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="space-y-0 mb-3">
                                                <div className="flex items-start gap-3">
                                                    <div className="flex flex-col items-center pt-0.5">
                                                        <MapPin size={16} className="text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
                                                        <div className="w-0.5 flex-1 bg-slate-300 dark:bg-slate-700 min-h-[24px]"></div>
                                                    </div>
                                                    <div className="flex-1 pb-2">
                                                        <p className="text-xs text-slate-500 dark:text-slate-400 mb-0.5">Pickup</p>
                                                        <p className="text-sm text-slate-900 dark:text-white">{trip.pickup}</p>
                                                    </div>
                                                </div>
                                                <div className="flex items-start gap-3">
                                                    <MapPinned size={16} className="text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
                                                    <div className="flex-1">
                                                        <p className="text-xs text-slate-500 dark:text-slate-400 mb-0.5">Drop-off</p>
                                                        <p className="text-sm text-slate-900 dark:text-white">{trip.dropoff}</p>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-4 gap-3 mb-3 p-3 bg-slate-50 dark:bg-slate-800 rounded">
                                                <div>
                                                    <p className="text-xs text-slate-500 dark:text-slate-400">Distance</p>
                                                    <p className="text-xs font-medium text-slate-900 dark:text-white">{trip.distance}</p>
                                                </div>
                                                <div>
                                                    <p className="text-xs text-slate-500 dark:text-slate-400">Duration</p>
                                                    <p className="text-xs font-medium text-slate-900 dark:text-white">{trip.duration}</p>
                                                </div>
                                                <div>
                                                    <p className="text-xs text-slate-500 dark:text-slate-400">Payment</p>
                                                    <p className="text-xs font-medium text-slate-900 dark:text-white">{trip.paymentMethod}</p>
                                                </div>
                                                <div>
                                                    <p className="text-xs text-slate-500 dark:text-slate-400">Passenger</p>
                                                    <p className="text-xs font-medium text-slate-900 dark:text-white truncate">{trip.passenger.name}</p>
                                                </div>
                                            </div>

                                            <div className="flex gap-2">
                                                {trip.status === 'completed' && (
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            alert('Button clicked! Creating PDF...');
                                                            console.log('DOWNLOAD BUTTON CLICKED! Trip ID:', trip.id);
                                                            handleDownloadInvoice(trip.id);
                                                        }}
                                                        style={{
                                                            position: 'relative',
                                                            zIndex: 100,
                                                            cursor: 'pointer',
                                                            pointerEvents: 'auto'
                                                        }}
                                                        className="px-3 py-1.5 rounded bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-medium flex items-center gap-1 transition-colors"
                                                    >
                                                        <Download size={12} />
                                                        Invoice
                                                    </button>
                                                )}
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleViewDetails(trip.id);
                                                    }}
                                                    className="px-3 py-1.5 rounded bg-emerald-800 dark:bg-emerald-700 hover:bg-emerald-900 dark:hover:bg-emerald-800 text-white text-xs font-medium flex items-center gap-1 transition-colors"
                                                >
                                                    <Eye size={12} />
                                                    Details
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

TripHistory.getLayout = function getLayout(page: React.ReactElement) {
    return <DriverLayout>{page}</DriverLayout>;
};
