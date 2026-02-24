import React, { useState } from 'react';
import { DriverLayout } from '@/components/driver/layout/DriverLayout';
import {
    HelpCircle, Phone, Mail, MessageCircle, FileText, ChevronDown, ChevronUp,
    Search, Clock, AlertCircle, CheckCircle, Book, Video, Headphones, X, Send,
    ExternalLink, Play, Download, ArrowRight, Youtube
} from 'lucide-react';
import { jsPDF } from 'jspdf';

interface FAQ {
    id: string;
    question: string;
    answer: string;
    category: string;
}

interface ChatMessage {
    id: string;
    sender: 'user' | 'support';
    message: string;
    time: string;
}

export default function HelpSupport() {
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<string>('all');
    const [expandedFAQ, setExpandedFAQ] = useState<string | null>(null);

    // Modal states
    const [showCallModal, setShowCallModal] = useState(false);
    const [showEmailModal, setShowEmailModal] = useState(false);
    const [showChatModal, setShowChatModal] = useState(false);
    const [showVideoModal, setShowVideoModal] = useState(false);
    const [showGuideModal, setShowGuideModal] = useState(false);
    const [showTrainingModal, setShowTrainingModal] = useState(false);

    // Expanded content states
    const [expandedGuideTopic, setExpandedGuideTopic] = useState<string | null>(null);
    const [expandedTrainingModule, setExpandedTrainingModule] = useState<string | null>(null);

    // Email form state
    const [emailSubject, setEmailSubject] = useState('');
    const [emailMessage, setEmailMessage] = useState('');
    const [emailSent, setEmailSent] = useState(false);

    // Chat state
    const [chatMessage, setChatMessage] = useState('');
    const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
        { id: '1', sender: 'support', message: 'Hello! How can I help you today?', time: '10:30 AM' }
    ]);

    const faqs: FAQ[] = [
        {
            id: '1',
            category: 'earnings',
            question: 'How do I request a payout?',
            answer: 'Go to the Earnings page and click on "Request Payout" button. Enter the amount you want to withdraw (minimum ₹500) and confirm. The payout will be processed within 1-2 business days to your registered bank account.'
        },
        {
            id: '2',
            category: 'earnings',
            question: 'When will I receive my earnings?',
            answer: 'Earnings are credited to your wallet immediately after trip completion. You can request a payout anytime, and it will be transferred to your bank account within 1-2 business days.'
        },
        {
            id: '3',
            category: 'trips',
            question: 'How do I accept a ride request?',
            answer: 'When you receive a ride request notification, tap "Accept" within 30 seconds. You will see the pickup location and passenger details. Navigate to the pickup point using the in-app navigation.'
        },
        {
            id: '4',
            category: 'trips',
            question: 'Can I cancel a trip after accepting?',
            answer: 'Yes, but frequent cancellations may affect your acceptance rate and eligibility for bonuses. Only cancel if absolutely necessary. Your cancellation rate should stay below 10%.'
        },
        {
            id: '5',
            category: 'account',
            question: 'How do I update my bank details?',
            answer: 'Go to Profile → Bank Details → Add/Update Bank Details. Enter your account information and verify with OTP. Changes will be reflected within 24 hours after verification.'
        },
        {
            id: '6',
            category: 'account',
            question: 'How do I upload or renew documents?',
            answer: 'Navigate to Documents page, select the document type you want to upload/renew, click "Upload" or "Replace", choose the file, and submit. Our team will verify within 24-48 hours.'
        },
        {
            id: '7',
            category: 'membership',
            question: 'What are the benefits of Gold membership?',
            answer: 'Gold membership offers 12% commission (vs 18% standard), priority support, exclusive bonuses, and advanced analytics. Upgrade from your Profile page for ₹999/month.'
        },
        {
            id: '8',
            category: 'membership',
            question: 'How do I upgrade my membership?',
            answer: 'Go to Profile page, find the Membership section, click "Upgrade to Gold" or "Upgrade to Premium", choose your payment method, and complete the payment. Benefits activate immediately.'
        },
        {
            id: '9',
            category: 'technical',
            question: 'The app is not working properly. What should I do?',
            answer: 'Try these steps: 1) Close and restart the app, 2) Check your internet connection, 3) Update to the latest version, 4) Clear app cache, 5) If issue persists, contact support with details.'
        },
        {
            id: '10',
            category: 'technical',
            question: 'How do I enable location services?',
            answer: 'Go to your phone Settings → Apps → D-Drive → Permissions → Location → Allow all the time. This is required for accepting rides and navigation.'
        }
    ];

    const categories = [
        { id: 'all', label: 'All Topics', icon: Book },
        { id: 'earnings', label: 'Earnings & Payouts', icon: FileText },
        { id: 'trips', label: 'Trips & Rides', icon: HelpCircle },
        { id: 'account', label: 'Account & Profile', icon: AlertCircle },
        { id: 'membership', label: 'Membership', icon: CheckCircle },
        { id: 'technical', label: 'Technical Issues', icon: AlertCircle }
    ];

    const videoTutorials = [
        { id: '1', title: 'Getting Started with D-Drive', duration: '5:30', url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' },
        { id: '2', title: 'How to Accept Rides', duration: '3:45', url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' },
        { id: '3', title: 'Managing Your Earnings', duration: '4:20', url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' },
        { id: '4', title: 'Document Upload Guide', duration: '6:15', url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' }
    ];

    const guideTopics = [
        {
            id: '1',
            title: 'Driver Onboarding Process',
            icon: CheckCircle,
            content: [
                {
                    step: '1. Registration',
                    details: 'Download the D-Drive Driver app and create your account using your mobile number. Verify your number with OTP.'
                },
                {
                    step: '2. Document Upload',
                    details: 'Upload required documents: Driving License, Vehicle Registration (RC), Insurance, PAN Card, and a recent photograph. Ensure all documents are valid and clearly visible.'
                },
                {
                    step: '3. Background Verification',
                    details: 'Our team will verify your documents and conduct a background check. This typically takes 24-48 hours.'
                },
                {
                    step: '4. Vehicle Inspection',
                    details: 'Schedule a vehicle inspection at our nearest partner center. We check safety features, cleanliness, and overall condition.'
                },
                {
                    step: '5. Training Session',
                    details: 'Complete the mandatory online training covering app usage, customer service, safety protocols, and earnings management.'
                },
                {
                    step: '6. Go Live',
                    details: 'Once approved, toggle "Go Online" in the app to start receiving ride requests. Welcome to the D-Drive family!'
                }
            ]
        },
        {
            id: '2',
            title: 'Earning & Commission Structure',
            icon: FileText,
            content: [
                {
                    step: 'Base Fare Structure',
                    details: 'Minimum fare: ₹50 | Base fare: ₹30 | Per km: ₹12 | Per minute: ₹2 | Surge pricing applies during peak hours (1.5x - 3x)'
                },
                {
                    step: 'Commission Tiers',
                    details: 'Standard: 18% commission | Gold: 12% commission (₹999/month) | Premium: 8% commission (₹1,999/month)'
                },
                {
                    step: 'Incentives & Bonuses',
                    details: 'Daily Target Bonus: Complete 15 rides/day for ₹300 | Weekly Bonus: 100+ rides for ₹2,000 | Peak Hour Bonus: ₹50 extra per ride during 8-10 AM & 6-9 PM'
                },
                {
                    step: 'Payout Schedule',
                    details: 'Instant wallet credit after each trip | Withdraw anytime (min ₹500) | Bank transfer within 1-2 business days | No withdrawal fees'
                },
                {
                    step: 'Tips & Ratings',
                    details: '100% of passenger tips go to you | Maintain 4.5+ rating for bonus eligibility | Excellent service = more tips and higher earnings'
                },
                {
                    step: 'Referral Earnings',
                    details: 'Refer a driver: ₹1,000 (after their first 10 trips) | Refer a passenger: ₹100 per referral | Unlimited earning potential'
                }
            ]
        },
        {
            id: '3',
            title: 'Safety Guidelines',
            icon: AlertCircle,
            content: [
                {
                    step: 'Before the Trip',
                    details: 'Verify passenger details match the app | Check vehicle condition and fuel | Ensure emergency contacts are updated | Keep first-aid kit accessible'
                },
                {
                    step: 'During the Trip',
                    details: 'Follow GPS navigation | Maintain speed limits | No phone usage while driving | Be courteous and professional | Keep doors locked until passenger verification'
                },
                {
                    step: 'Emergency Protocols',
                    details: 'SOS button in app connects to 24/7 support | Share trip details with emergency contact | Police helpline: 100 | D-Drive Safety: 1800-XXX-XXXX'
                },
                {
                    step: 'COVID-19 Safety',
                    details: 'Wear mask at all times | Sanitize vehicle after each trip | Maintain ventilation | Provide hand sanitizer | Limit passenger count as per guidelines'
                },
                {
                    step: 'Passenger Conduct',
                    details: 'Report inappropriate behavior immediately | You have the right to refuse unsafe rides | Use in-app reporting for any issues | Zero tolerance for harassment'
                },
                {
                    step: 'Vehicle Maintenance',
                    details: 'Regular servicing every 3 months | Check brakes, tires, lights daily | Keep vehicle clean and odor-free | Maintain valid insurance and PUC certificate'
                }
            ]
        },
        {
            id: '4',
            title: 'App Features & Navigation',
            icon: Book,
            content: [
                {
                    step: 'Dashboard Overview',
                    details: 'Today\'s earnings | Active/Completed rides | Online hours | Acceptance rate | Current rating | Quick access to all features'
                },
                {
                    step: 'Going Online/Offline',
                    details: 'Toggle switch in top-right | Green = Online (receiving requests) | Gray = Offline | Set your availability schedule in Settings'
                },
                {
                    step: 'Accepting Rides',
                    details: 'Ride request shows: Pickup location, distance, estimated fare | 30 seconds to accept | Swipe to accept | Navigation starts automatically'
                },
                {
                    step: 'Trip Management',
                    details: 'Start trip: Verify OTP from passenger | Navigate: Use in-app GPS or Google Maps | End trip: Swipe to complete | Collect payment: Cash or digital'
                },
                {
                    step: 'Earnings Page',
                    details: 'View daily/weekly/monthly earnings | Download trip invoices | Request payouts | Track pending clearances | View commission breakdown'
                },
                {
                    step: 'Profile & Settings',
                    details: 'Update personal info | Manage documents | Bank details | Membership upgrade | Language preferences | Notification settings | Help & Support'
                }
            ]
        }
    ];

    const trainingModules = [
        {
            id: '1',
            title: 'Customer Service Excellence',
            progress: 75,
            lessons: [
                {
                    name: 'First Impressions Matter',
                    content: 'Greet passengers with a smile | Keep vehicle clean and fresh | Dress professionally | Offer water/tissues | Create a welcoming atmosphere'
                },
                {
                    name: 'Communication Skills',
                    content: 'Be polite and respectful | Listen actively to passenger needs | Avoid controversial topics | Respect privacy - don\'t force conversation | Use professional language'
                },
                {
                    name: 'Handling Complaints',
                    content: 'Stay calm and listen | Apologize sincerely | Offer solutions | Report to support if needed | Learn from feedback to improve'
                },
                {
                    name: 'Going the Extra Mile',
                    content: 'Help with luggage | Adjust AC/music to passenger preference | Suggest best routes | Share local tips if asked | Remember: Happy passengers = Better ratings + More tips!'
                }
            ]
        },
        {
            id: '2',
            title: 'Safe Driving Practices',
            progress: 100,
            lessons: [
                {
                    name: 'Defensive Driving',
                    content: 'Anticipate other drivers\' actions | Maintain safe following distance (3-second rule) | Check blind spots | Use indicators early | Stay alert and focused'
                },
                {
                    name: 'Speed & Traffic Rules',
                    content: 'Follow speed limits strictly | Obey traffic signals | No overtaking from left | Use designated lanes | Stop at zebra crossings for pedestrians'
                },
                {
                    name: 'Weather Conditions',
                    content: 'Reduce speed in rain | Use headlights in low visibility | Avoid sudden braking | Increase following distance | Pull over if conditions are severe'
                },
                {
                    name: 'Fatigue Management',
                    content: 'Take breaks every 2 hours | Get 7-8 hours sleep | Avoid driving if drowsy | Stay hydrated | Limit continuous driving to 10 hours/day'
                }
            ]
        },
        {
            id: '3',
            title: 'Route Optimization',
            progress: 45,
            lessons: [
                {
                    name: 'Using GPS Effectively',
                    content: 'Always follow app navigation | Check route before starting | Know alternative routes | Update maps regularly | Report road closures in app'
                },
                {
                    name: 'Peak Hour Strategy',
                    content: 'Avoid main roads during rush hour | Use service lanes | Know traffic patterns | Position yourself near high-demand areas | Accept rides strategically'
                },
                {
                    name: 'Fuel Efficiency',
                    content: 'Maintain steady speed | Avoid rapid acceleration | Turn off engine in long waits | Keep tires properly inflated | Regular vehicle servicing = Better mileage'
                },
                {
                    name: 'Maximizing Earnings',
                    content: 'Work during surge hours | Accept rides near your location | Minimize empty runs | Use heatmap feature | Complete daily targets for bonuses'
                }
            ]
        },
        {
            id: '4',
            title: 'Conflict Resolution',
            progress: 0,
            lessons: [
                {
                    name: 'De-escalation Techniques',
                    content: 'Stay calm and composed | Lower your voice | Show empathy | Don\'t take it personally | Focus on finding solutions'
                },
                {
                    name: 'Common Scenarios',
                    content: 'Fare disputes: Show app fare breakdown | Route concerns: Explain GPS navigation | Delays: Apologize and communicate | Cancellations: Follow app policy'
                },
                {
                    name: 'When to Involve Support',
                    content: 'Passenger is aggressive or threatening | Payment disputes | Damaged property | Safety concerns | Any situation making you uncomfortable'
                },
                {
                    name: 'Post-Incident Protocol',
                    content: 'Report immediately in app | Document with photos if needed | Contact support hotline | File police complaint if necessary | Don\'t engage in arguments'
                }
            ]
        }
    ];

    const filteredFAQs = faqs.filter(faq => {
        const matchesCategory = selectedCategory === 'all' || faq.category === selectedCategory;
        const matchesSearch = searchQuery === '' ||
            faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
            faq.answer.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesCategory && matchesSearch;
    });

    const toggleFAQ = (id: string) => {
        setExpandedFAQ(expandedFAQ === id ? null : id);
    };

    const handleSendEmail = () => {
        setEmailSent(true);
        setTimeout(() => {
            setEmailSent(false);
            setEmailSubject('');
            setEmailMessage('');
            setShowEmailModal(false);
        }, 2000);
    };

    const handleSendChatMessage = () => {
        if (!chatMessage.trim()) return;

        const newMessage: ChatMessage = {
            id: Date.now().toString(),
            sender: 'user',
            message: chatMessage,
            time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
        };

        setChatMessages([...chatMessages, newMessage]);
        setChatMessage('');

        // Simulate support response
        setTimeout(() => {
            const supportMessage: ChatMessage = {
                id: (Date.now() + 1).toString(),
                sender: 'support',
                message: 'Thank you for your message. Our team is reviewing your query and will respond shortly.',
                time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
            };
            setChatMessages(prev => [...prev, supportMessage]);
        }, 1500);
    };

    const handleDownloadPDF = (topicId: string, topicTitle: string) => {
        // Create a simple PDF for the guide topic
        const topic = guideTopics.find(t => t.id === topicId);
        if (!topic) return;

        try {
            const doc = new jsPDF();

            // Header
            doc.setFillColor(16, 185, 129);
            doc.rect(0, 0, 210, 40, 'F');
            doc.setTextColor(255, 255, 255);
            doc.setFontSize(24);
            doc.setFont('helvetica', 'bold');
            doc.text('D-DRIVE', 105, 20, { align: 'center' });
            doc.setFontSize(14);
            doc.setFont('helvetica', 'normal');
            doc.text('Driver Guide', 105, 30, { align: 'center' });

            // Title
            doc.setTextColor(51, 51, 51);
            doc.setFontSize(18);
            doc.setFont('helvetica', 'bold');
            doc.text(topic.title, 20, 55);

            // Content
            let yPos = 70;
            doc.setFontSize(10);
            doc.setFont('helvetica', 'normal');

            if (topic.content) {
                topic.content.forEach((item, index) => {
                    // Check if we need a new page
                    if (yPos > 270) {
                        doc.addPage();
                        yPos = 20;
                    }

                    // Step title
                    doc.setFont('helvetica', 'bold');
                    doc.setFontSize(11);
                    doc.text(`${index + 1}. ${item.step}`, 20, yPos);
                    yPos += 6;

                    // Details
                    doc.setFont('helvetica', 'normal');
                    doc.setFontSize(9);
                    const lines = doc.splitTextToSize(item.details, 170);
                    doc.text(lines, 25, yPos);
                    yPos += lines.length * 5 + 8;
                });
            }

            // Footer
            const pageCount = doc.getNumberOfPages();
            for (let i = 1; i <= pageCount; i++) {
                doc.setPage(i);
                doc.setFontSize(8);
                doc.setTextColor(128, 128, 128);
                doc.text(`Page ${i} of ${pageCount}`, 105, 290, { align: 'center' });
                doc.text('© D-Drive - Driver Guide', 105, 285, { align: 'center' });
            }

            doc.save(`DDrive_Guide_${topicTitle.replace(/\s+/g, '_')}.pdf`);
            alert('✅ PDF Guide downloaded successfully!');
        } catch (error) {
            console.error('PDF Error:', error);
            alert('Failed to download PDF. Please try again.');
        }
    };

    const handleOpenVideo = (topicId: string) => {
        // Open the video selection modal
        setShowVideoModal(true);
    };

    const handleDownloadTrainingPDF = (moduleId: string, moduleTitle: string) => {
        const module = trainingModules.find(m => m.id === moduleId);
        if (!module) return;

        try {
            const doc = new jsPDF();

            // Header
            doc.setFillColor(234, 179, 8); // Yellow
            doc.rect(0, 0, 210, 40, 'F');
            doc.setTextColor(255, 255, 255);
            doc.setFontSize(24);
            doc.setFont('helvetica', 'bold');
            doc.text('D-DRIVE', 105, 20, { align: 'center' });
            doc.setFontSize(14);
            doc.setFont('helvetica', 'normal');
            doc.text('Training Center', 105, 30, { align: 'center' });

            // Title
            doc.setTextColor(51, 51, 51);
            doc.setFontSize(18);
            doc.setFont('helvetica', 'bold');
            doc.text(module.title, 20, 55);

            // Progress
            doc.setFontSize(10);
            doc.setFont('helvetica', 'normal');
            doc.text(`Progress: ${module.progress}%`, 20, 65);

            // Content
            let yPos = 80;
            doc.setFontSize(10);

            if (module.lessons) {
                module.lessons.forEach((lesson, index) => {
                    // Check if we need a new page
                    if (yPos > 260) {
                        doc.addPage();
                        yPos = 20;
                    }

                    // Lesson title
                    doc.setFont('helvetica', 'bold');
                    doc.setFontSize(12);
                    doc.text(`Lesson ${index + 1}: ${lesson.name}`, 20, yPos);
                    yPos += 7;

                    // Content
                    doc.setFont('helvetica', 'normal');
                    doc.setFontSize(9);
                    const lines = doc.splitTextToSize(lesson.content, 170);
                    doc.text(lines, 25, yPos);
                    yPos += lines.length * 5 + 10;
                });
            }

            // Footer
            const pageCount = doc.getNumberOfPages();
            for (let i = 1; i <= pageCount; i++) {
                doc.setPage(i);
                doc.setFontSize(8);
                doc.setTextColor(128, 128, 128);
                doc.text(`Page ${i} of ${pageCount}`, 105, 290, { align: 'center' });
                doc.text('© D-Drive - Training Materials', 105, 285, { align: 'center' });
            }

            doc.save(`DDrive_Training_${moduleTitle.replace(/\s+/g, '_')}.pdf`);
            alert('✅ Training PDF downloaded successfully!');
        } catch (error) {
            console.error('PDF Error:', error);
            alert('Failed to download PDF. Please try again.');
        }
    };

    return (
        <>
            <div className="h-full overflow-y-auto bg-slate-50 dark:bg-slate-950">
                {/* Header */}
                <div className="p-5 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                    <h1 className="text-xl font-bold text-slate-900 dark:text-white">Help & Support</h1>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        Get help with your account, trips, and earnings
                    </p>
                </div>

                <div className="max-w-7xl mx-auto p-5">
                    {/* Single Encompassing Card */}
                    <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 relative overflow-hidden">
                        {/* Blobs */}
                        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>
                        <div className="absolute bottom-0 left-0 w-64 h-64 bg-cyan-500/5 rounded-full blur-3xl -ml-16 -mb-16 pointer-events-none"></div>

                        {/* Quick Contact Section */}
                        <div className="p-6 border-b border-slate-100 dark:border-slate-800 relative z-10">
                            <h2 className="text-sm font-semibold text-slate-900 dark:text-white mb-4">Quick Contact</h2>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                <button
                                    onClick={() => setShowCallModal(true)}
                                    className="p-4 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-emerald-50/50 dark:hover:bg-emerald-900/10 hover:border-emerald-200 dark:hover:border-emerald-800 transition-all text-left group bg-opacity-50 dark:bg-opacity-50"
                                >
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
                                                <Phone size={18} className="text-emerald-600 dark:text-emerald-400" />
                                            </div>
                                            <div>
                                                <p className="text-sm font-semibold text-slate-900 dark:text-white">Call Us</p>
                                                <p className="text-xs text-slate-500 dark:text-slate-400">+91 1800-123-4567</p>
                                            </div>
                                        </div>
                                        <ArrowRight size={16} className="text-slate-400 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors" />
                                    </div>
                                </button>
                                <button
                                    onClick={() => setShowEmailModal(true)}
                                    className="p-4 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-emerald-50/50 dark:hover:bg-emerald-900/10 hover:border-emerald-200 dark:hover:border-emerald-800 transition-all text-left group bg-opacity-50 dark:bg-opacity-50"
                                >
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                                                <Mail size={18} className="text-blue-600 dark:text-blue-400" />
                                            </div>
                                            <div>
                                                <p className="text-sm font-semibold text-slate-900 dark:text-white">Email Us</p>
                                                <p className="text-xs text-slate-500 dark:text-slate-400">support@ddrive.com</p>
                                            </div>
                                        </div>
                                        <ArrowRight size={16} className="text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors" />
                                    </div>
                                </button>
                                <button
                                    onClick={() => setShowChatModal(true)}
                                    className="p-4 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-emerald-50/50 dark:hover:bg-emerald-900/10 hover:border-emerald-200 dark:hover:border-emerald-800 transition-all text-left group bg-opacity-50 dark:bg-opacity-50"
                                >
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
                                                <MessageCircle size={18} className="text-purple-600 dark:text-purple-400" />
                                            </div>
                                            <div>
                                                <p className="text-sm font-semibold text-slate-900 dark:text-white">Live Chat</p>
                                                <p className="text-xs text-slate-500 dark:text-slate-400">Chat with support</p>
                                            </div>
                                        </div>
                                        <ArrowRight size={16} className="text-slate-400 group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors" />
                                    </div>
                                </button>
                            </div>
                        </div>

                        {/* Support Hours */}
                        <div className="p-6 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 relative z-10">
                            <div className="flex items-center gap-2 text-sm">
                                <Clock size={16} className="text-slate-500 dark:text-slate-400" />
                                <span className="text-slate-600 dark:text-slate-400">Support Hours:</span>
                                <span className="font-semibold text-slate-900 dark:text-white">24/7 Available</span>
                                <span className="text-slate-500 dark:text-slate-400">•</span>
                                <span className="text-emerald-600 dark:text-emerald-400 font-medium">Online Now</span>
                            </div>
                        </div>

                        {/* Resources Section */}
                        <div className="p-6 border-b border-slate-100 dark:border-slate-800 relative z-10">
                            <h2 className="text-sm font-semibold text-slate-900 dark:text-white mb-4">Resources</h2>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                <button
                                    onClick={() => setShowVideoModal(true)}
                                    className="p-4 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors text-left group bg-opacity-50 dark:bg-opacity-50"
                                >
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-start gap-3">
                                            <Video size={18} className="text-slate-600 dark:text-slate-400 mt-0.5" />
                                            <div>
                                                <p className="text-sm font-semibold text-slate-900 dark:text-white mb-1">Video Tutorials</p>
                                                <p className="text-xs text-slate-500 dark:text-slate-400">Learn how to use the app</p>
                                            </div>
                                        </div>
                                        <ArrowRight size={14} className="text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300 transition-colors flex-shrink-0" />
                                    </div>
                                </button>
                                <button
                                    onClick={() => setShowGuideModal(true)}
                                    className="p-4 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors text-left group bg-opacity-50 dark:bg-opacity-50"
                                >
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-start gap-3">
                                            <Book size={18} className="text-slate-600 dark:text-slate-400 mt-0.5" />
                                            <div>
                                                <p className="text-sm font-semibold text-slate-900 dark:text-white mb-1">Driver Guide</p>
                                                <p className="text-xs text-slate-500 dark:text-slate-400">Complete documentation</p>
                                            </div>
                                        </div>
                                        <ArrowRight size={14} className="text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300 transition-colors flex-shrink-0" />
                                    </div>
                                </button>
                                <button
                                    onClick={() => setShowTrainingModal(true)}
                                    className="p-4 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors text-left group bg-opacity-50 dark:bg-opacity-50"
                                >
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-start gap-3">
                                            <Headphones size={18} className="text-slate-600 dark:text-slate-400 mt-0.5" />
                                            <div>
                                                <p className="text-sm font-semibold text-slate-900 dark:text-white mb-1">Training Center</p>
                                                <p className="text-xs text-slate-500 dark:text-slate-400">Improve your skills</p>
                                            </div>
                                        </div>
                                        <ArrowRight size={14} className="text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300 transition-colors flex-shrink-0" />
                                    </div>
                                </button>
                            </div>
                        </div>

                        {/* FAQ Section */}
                        <div className="p-6 relative z-10">
                            <h2 className="text-sm font-semibold text-slate-900 dark:text-white mb-4">Frequently Asked Questions</h2>

                            {/* Search */}
                            <div className="mb-4">
                                <div className="relative">
                                    <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                                    <input
                                        type="text"
                                        placeholder="Search for help..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        className="w-full pl-10 pr-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-700"
                                    />
                                </div>
                            </div>

                            {/* Category Filter */}
                            <div className="mb-4 flex gap-2 flex-wrap">
                                {categories.map((cat) => {
                                    const Icon = cat.icon;
                                    return (
                                        <button
                                            key={cat.id}
                                            onClick={() => setSelectedCategory(cat.id)}
                                            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors flex items-center gap-1 ${selectedCategory === cat.id
                                                ? 'bg-emerald-800 dark:bg-emerald-700 text-white'
                                                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                                                }`}
                                        >
                                            <Icon size={12} />
                                            {cat.label}
                                        </button>
                                    );
                                })}
                            </div>

                            {/* FAQ List */}
                            {filteredFAQs.length === 0 ? (
                                <div className="text-center py-12">
                                    <HelpCircle size={48} className="mx-auto mb-4 text-slate-300 dark:text-slate-700" />
                                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-1">No results found</h3>
                                    <p className="text-xs text-slate-500 dark:text-slate-400">
                                        Try adjusting your search or category filter
                                    </p>
                                </div>
                            ) : (
                                <div className="space-y-2">
                                    {filteredFAQs.map((faq) => (
                                        <div
                                            key={faq.id}
                                            className="border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden bg-opacity-50 dark:bg-opacity-50"
                                        >
                                            <button
                                                onClick={() => toggleFAQ(faq.id)}
                                                className="w-full p-4 flex items-center justify-between text-left hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                                            >
                                                <span className="text-sm font-semibold text-slate-900 dark:text-white pr-4">
                                                    {faq.question}
                                                </span>
                                                {expandedFAQ === faq.id ? (
                                                    <ChevronUp size={18} className="text-slate-500 dark:text-slate-400 flex-shrink-0" />
                                                ) : (
                                                    <ChevronDown size={18} className="text-slate-500 dark:text-slate-400 flex-shrink-0" />
                                                )}
                                            </button>
                                            {expandedFAQ === faq.id && (
                                                <div className="px-4 pb-4 pt-0">
                                                    <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                                                        {faq.answer}
                                                    </p>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Still Need Help */}
                        <div className="p-6 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 relative z-10">
                            <div className="text-center">
                                <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-2">Still need help?</h3>
                                <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
                                    Our support team is available 24/7 to assist you
                                </p>
                                <button
                                    onClick={() => setShowChatModal(true)}
                                    className="px-4 py-2 rounded-lg bg-emerald-800 dark:bg-emerald-700 hover:bg-emerald-900 dark:hover:bg-emerald-800 text-white text-sm font-medium transition-colors"
                                >
                                    Contact Support
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Call Modal */}
            {showCallModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 w-full max-w-md relative overflow-hidden">
                        {/* Blob in Modal */}
                        <div className="absolute top-0 left-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl -ml-10 -mt-10 pointer-events-none"></div>

                        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between relative z-10">
                            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Call Support</h3>
                            <button onClick={() => setShowCallModal(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300">
                                <X size={20} />
                            </button>
                        </div>
                        <div className="p-6 relative z-10">
                            <div className="text-center mb-6">
                                <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center mx-auto mb-4">
                                    <Phone size={32} className="text-emerald-600 dark:text-emerald-400" />
                                </div>
                                <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">24/7 Support Hotline</p>
                                <p className="text-2xl font-bold text-slate-900 dark:text-white">+91 1800-123-4567</p>
                            </div>
                            <div className="space-y-3">
                                <a
                                    href="tel:+911800123456"
                                    className="block w-full px-4 py-3 rounded-lg bg-emerald-800 dark:bg-emerald-700 hover:bg-emerald-900 dark:hover:bg-emerald-800 text-white text-sm font-medium text-center transition-colors"
                                >
                                    Call Now
                                </a>
                                <button
                                    onClick={() => setShowCallModal(false)}
                                    className="w-full px-4 py-3 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-sm font-medium transition-colors"
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Email Modal */}
            {showEmailModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 w-full max-w-2xl max-h-[90vh] overflow-y-auto relative overflow-hidden">
                        {/* Blob in Modal */}
                        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-3xl -mr-10 -mt-10 pointer-events-none"></div>

                        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between sticky top-0 bg-white/90 dark:bg-slate-900/90 z-20">
                            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Email Support</h3>
                            <button onClick={() => setShowEmailModal(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300">
                                <X size={20} />
                            </button>
                        </div>
                        <div className="p-6 relative z-10 w-full">
                            {emailSent ? (
                                <div className="text-center py-8">
                                    <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center mx-auto mb-4">
                                        <CheckCircle size={32} className="text-emerald-600 dark:text-emerald-400" />
                                    </div>
                                    <h4 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Email Sent!</h4>
                                    <p className="text-sm text-slate-600 dark:text-slate-400">
                                        We'll respond within 24 hours
                                    </p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">Subject</label>
                                        <input
                                            type="text"
                                            value={emailSubject}
                                            onChange={(e) => setEmailSubject(e.target.value)}
                                            placeholder="Enter subject..."
                                            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-700"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">Message</label>
                                        <textarea
                                            value={emailMessage}
                                            onChange={(e) => setEmailMessage(e.target.value)}
                                            placeholder="Describe your issue..."
                                            rows={6}
                                            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-700 resize-none"
                                        />
                                    </div>
                                    <div className="flex gap-3">
                                        <button
                                            onClick={handleSendEmail}
                                            disabled={!emailSubject || !emailMessage}
                                            className="flex-1 px-4 py-3 rounded-lg bg-emerald-800 dark:bg-emerald-700 hover:bg-emerald-900 dark:hover:bg-emerald-800 text-white text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                        >
                                            <Send size={16} />
                                            Send Email
                                        </button>
                                        <button
                                            onClick={() => setShowEmailModal(false)}
                                            className="px-4 py-3 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-sm font-medium transition-colors"
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Chat Modal */}
            {showChatModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 w-full max-w-sm h-[500px] flex flex-col relative overflow-hidden shadow-2xl">
                        {/* Blob in Modal */}
                        <div className="absolute bottom-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full blur-3xl -mr-10 -mb-10 pointer-events-none"></div>

                        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between relative z-10 bg-white/95 dark:bg-slate-900/95">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
                                    <Headphones size={20} className="text-emerald-600 dark:text-emerald-400" />
                                </div>
                                <div>
                                    <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-none">Live Support</h3>
                                    <p className="text-[10px] text-emerald-600 dark:text-emerald-400 flex items-center gap-1 mt-1 font-medium">
                                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400 animate-pulse"></span>
                                        Online • Replies in mins
                                    </p>
                                </div>
                            </div>
                            <button onClick={() => setShowChatModal(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg">
                                <X size={18} />
                            </button>
                        </div>
                        <div className="flex-1 overflow-y-auto p-4 space-y-4 relative z-10 w-full bg-slate-50/50 dark:bg-slate-900/50">
                            {chatMessages.map((msg) => (
                                <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                                    <div className={`max-w-[85%] ${msg.sender === 'user'
                                        ? 'bg-gradient-to-br from-emerald-600 to-emerald-700 text-white rounded-2xl rounded-tr-sm'
                                        : 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-2xl rounded-tl-sm'} p-3 shadow-sm`}>
                                        <p className="text-sm leading-relaxed">{msg.message}</p>
                                        <p className={`text-[10px] mt-1.5 font-medium ${msg.sender === 'user' ? 'text-emerald-100/70' : 'text-slate-500/70'}`}>
                                            {msg.time}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="p-4 border-t border-slate-100 dark:border-slate-800 relative z-10 bg-white dark:bg-slate-900">
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    value={chatMessage}
                                    onChange={(e) => setChatMessage(e.target.value)}
                                    onKeyPress={(e) => e.key === 'Enter' && handleSendChatMessage()}
                                    placeholder="Type a message..."
                                    className="flex-1 px-4 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600 transition-all"
                                />
                                <button
                                    onClick={handleSendChatMessage}
                                    disabled={!chatMessage.trim()}
                                    className="w-10 h-10 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center shadow-lg shadow-emerald-600/20 active:scale-95"
                                >
                                    <Send size={18} />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Video Tutorials Modal */}
            {showVideoModal && (
                <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
                    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 w-full max-w-xl max-h-[90vh] overflow-y-auto relative shadow-2xl">
                        {/* Decorative gradient blob */}
                        <div className="absolute top-0 right-0 w-48 h-48 bg-red-500/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none"></div>

                        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between sticky top-0 bg-white/95 dark:bg-slate-900/95 z-20 rounded-t-2xl">
                            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Video Tutorials</h3>
                            <button
                                onClick={() => setShowVideoModal(false)}
                                className="text-slate-400 hover:text-red-500 dark:hover:text-red-400 transition-colors p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
                            >
                                <X size={20} />
                            </button>
                        </div>
                        <div className="p-6 relative z-10 w-full">
                            <div className="space-y-4">
                                {videoTutorials.map((video) => (
                                    <div
                                        key={video.id}
                                        onClick={() => window.open(video.url, '_blank')}
                                        className="p-5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50 hover:border-red-300 dark:hover:border-red-900/50 hover:shadow-xl hover:shadow-red-500/10 transition-all duration-300 cursor-pointer group"
                                    >
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-4">
                                                <div className="w-14 h-14 rounded-xl bg-red-50 dark:bg-red-900/20 flex items-center justify-center transition-transform group-hover:scale-110 duration-300">
                                                    <div className="relative">
                                                        <Play size={24} className="text-red-600 dark:text-red-500 fill-red-600/20" />
                                                        <Youtube size={12} className="absolute -bottom-1 -right-1 text-red-600" />
                                                    </div>
                                                </div>
                                                <div>
                                                    <p className="text-[16px] font-bold text-slate-900 dark:text-white group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors">
                                                        {video.title}
                                                    </p>
                                                    <div className="flex items-center gap-3 mt-1">
                                                        <span className="text-xs font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1">
                                                            <Clock size={12} />
                                                            {video.duration}
                                                        </span>
                                                        <span className="w-1 h-1 rounded-full bg-slate-300 dark:bg-slate-600"></span>
                                                        <span className="text-[10px] font-bold text-red-600/70 dark:text-red-400/70 uppercase tracking-wider">YouTube Official</span>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="w-10 h-10 rounded-full border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-400 group-hover:text-red-600 group-hover:border-red-200 transition-all">
                                                <ExternalLink size={18} />
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="mt-8 p-5 bg-gradient-to-br from-red-600 to-red-800 rounded-2xl text-white relative overflow-hidden group shadow-lg shadow-red-500/20">
                                <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -mr-10 -mt-10 group-hover:scale-150 transition-transform duration-700"></div>
                                <div className="relative z-10">
                                    <div className="flex items-center gap-2 mb-2">
                                        <Youtube size={20} className="fill-white" />
                                        <span className="text-xs font-bold uppercase tracking-widest">Subscribe Now</span>
                                    </div>
                                    <h4 className="text-lg font-bold mb-1">D-Drive Driver Academy</h4>
                                    <p className="text-sm text-red-50 opacity-90 mb-4">Official tutorials, tips, and success stories for our driver partners.</p>
                                    <button
                                        onClick={() => window.open('https://www.youtube.com/@DDriveOfficial', '_blank')}
                                        className="px-6 py-2.5 bg-white text-red-600 rounded-lg text-sm font-bold shadow-md hover:bg-red-50 transition-colors flex items-center gap-2"
                                    >
                                        Visit Channel
                                        <ArrowRight size={16} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Driver Guide Modal */}
            {showGuideModal && (
                <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
                    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 w-full max-w-xl max-h-[90vh] overflow-y-auto relative shadow-2xl">
                        {/* Blob in Modal */}
                        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-3xl -mr-10 -mt-10 pointer-events-none"></div>

                        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between sticky top-0 bg-white/90 dark:bg-slate-900/90 z-20">
                            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Driver Guide</h3>
                            <button onClick={() => setShowGuideModal(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300">
                                <X size={20} />
                            </button>
                        </div>
                        <div className="p-6 relative z-10 w-full">
                            <div className="space-y-3">
                                {guideTopics.map((topic) => {
                                    const Icon = topic.icon;
                                    const isExpanded = expandedGuideTopic === topic.id;
                                    return (
                                        <div key={topic.id} className="group rounded-xl border border-slate-200 dark:border-slate-700 bg-gradient-to-br from-white to-slate-50/50 dark:from-slate-900 dark:to-slate-800/50 overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300">
                                            <div
                                                onClick={() => setExpandedGuideTopic(isExpanded ? null : topic.id)}
                                                className="p-5 hover:bg-gradient-to-r hover:from-emerald-50/50 hover:to-blue-50/50 dark:hover:from-emerald-900/10 dark:hover:to-blue-900/10 transition-all duration-300 cursor-pointer"
                                            >
                                                <div className="flex items-center justify-between">
                                                    <div className="flex items-center gap-4">
                                                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-600 dark:from-emerald-600 dark:to-emerald-700 flex items-center justify-center shadow-lg shadow-emerald-500/30">
                                                            <Icon size={20} className="text-white" />
                                                        </div>
                                                        <div>
                                                            <p className="text-sm font-bold text-slate-900 dark:text-white">{topic.title}</p>
                                                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                                                                {topic.content?.length || 0} steps • Click to expand
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <div className={`p-2 rounded-lg transition-all duration-300 ${isExpanded ? 'bg-emerald-100 dark:bg-emerald-900/30' : 'bg-slate-100 dark:bg-slate-800'}`}>
                                                            {isExpanded ? (
                                                                <ChevronUp size={18} className="text-emerald-600 dark:text-emerald-400" />
                                                            ) : (
                                                                <ChevronDown size={18} className="text-slate-600 dark:text-slate-400" />
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            {isExpanded && topic.content && (
                                                <>
                                                    {/* Action Buttons */}
                                                    <div className="px-5 pb-4 flex gap-3 bg-gradient-to-b from-slate-50/50 to-transparent dark:from-slate-800/30 dark:to-transparent">
                                                        <button
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                handleDownloadPDF(topic.id, topic.title);
                                                            }}
                                                            className="flex-1 px-4 py-2.5 bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 dark:from-emerald-700 dark:to-emerald-800 dark:hover:from-emerald-800 dark:hover:to-emerald-900 text-white text-sm font-semibold rounded-lg transition-all duration-300 flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/30 hover:shadow-xl hover:shadow-emerald-500/40 hover:-translate-y-0.5"
                                                        >
                                                            <Download size={16} />
                                                            Download PDF
                                                        </button>
                                                        <button
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                handleOpenVideo(topic.id);
                                                            }}
                                                            className="flex-1 px-4 py-2.5 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white text-sm font-semibold rounded-lg transition-all duration-300 flex items-center justify-center gap-2 shadow-lg shadow-red-500/30 hover:shadow-xl hover:shadow-red-500/40 hover:-translate-y-0.5"
                                                        >
                                                            <Youtube size={16} />
                                                            Watch on YouTube
                                                        </button>
                                                    </div>

                                                    {/* Content */}
                                                    <div className="px-5 pb-5 space-y-3">
                                                        {topic.content.map((item, index) => (
                                                            <div
                                                                key={index}
                                                                className="p-4 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-emerald-300 dark:hover:border-emerald-700 transition-all duration-300 hover:shadow-md group/item"
                                                            >
                                                                <div className="flex items-start gap-3">
                                                                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 to-emerald-600 dark:from-emerald-600 dark:to-emerald-700 flex items-center justify-center flex-shrink-0 shadow-md">
                                                                        <span className="text-sm font-bold text-white">{index + 1}</span>
                                                                    </div>
                                                                    <div className="flex-1">
                                                                        <p className="text-sm font-bold text-slate-900 dark:text-white mb-2 group-hover/item:text-emerald-600 dark:group-hover/item:text-emerald-400 transition-colors">
                                                                            {item.step}
                                                                        </p>
                                                                        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                                                                            {item.details}
                                                                        </p>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Training Center Modal */}
            {showTrainingModal && (
                <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
                    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 w-full max-w-2xl max-h-[90vh] overflow-y-auto relative shadow-2xl">
                        {/* Decorative gradient blob */}
                        <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-yellow-500/20 to-orange-500/20 rounded-full blur-3xl -mr-32 -mt-32 pointer-events-none"></div>
                        <div className="absolute bottom-0 left-0 w-64 h-64 bg-gradient-to-tr from-blue-500/10 to-indigo-500/10 rounded-full blur-3xl -ml-32 -mb-32 pointer-events-none"></div>

                        <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between sticky top-0 bg-white/95 dark:bg-slate-900/95 z-20 rounded-t-2xl">
                            <div>
                                <h3 className="text-xl font-bold text-slate-900 dark:text-white">Training Center</h3>
                                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Master your skills and boost your earnings</p>
                            </div>
                            <button
                                onClick={() => setShowTrainingModal(false)}
                                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
                            >
                                <X size={20} />
                            </button>
                        </div>
                        <div className="p-6 relative z-10 w-full">
                            <div className="space-y-4">
                                {trainingModules.map((module) => {
                                    const isExpanded = expandedTrainingModule === module.id;
                                    return (
                                        <div
                                            key={module.id}
                                            className="group rounded-xl border border-slate-200 dark:border-slate-700 bg-gradient-to-br from-white to-slate-50/50 dark:from-slate-900 dark:to-slate-800/50 overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300"
                                        >
                                            <div
                                                onClick={() => setExpandedTrainingModule(isExpanded ? null : module.id)}
                                                className="p-5 hover:bg-gradient-to-r hover:from-yellow-50/30 hover:to-orange-50/30 dark:hover:from-yellow-900/10 dark:hover:to-orange-900/10 transition-all duration-300 cursor-pointer"
                                            >
                                                <div className="flex items-center justify-between mb-4">
                                                    <div className="flex items-center gap-4">
                                                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-yellow-500 to-orange-600 flex items-center justify-center shadow-lg shadow-yellow-500/30">
                                                            <Book size={20} className="text-white" />
                                                        </div>
                                                        <div>
                                                            <div className="flex items-center gap-2">
                                                                <p className="text-sm font-bold text-slate-900 dark:text-white">{module.title}</p>
                                                                {module.progress === 100 && (
                                                                    <div className="flex items-center gap-1 px-2 py-0.5 bg-emerald-100 dark:bg-emerald-900/30 rounded-full">
                                                                        <CheckCircle size={10} className="text-emerald-600 dark:text-emerald-400" />
                                                                        <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider">Completed</span>
                                                                    </div>
                                                                )}
                                                            </div>
                                                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                                                                {module.lessons?.length || 0} lessons • {module.progress}% complete
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <div className={`p-2 rounded-lg transition-all duration-300 ${isExpanded ? 'bg-yellow-100 dark:bg-yellow-900/30' : 'bg-slate-100 dark:bg-slate-800'}`}>
                                                            {isExpanded ? (
                                                                <ChevronUp size={18} className="text-yellow-600 dark:text-yellow-400" />
                                                            ) : (
                                                                <ChevronDown size={18} className="text-slate-600 dark:text-slate-400" />
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2.5 overflow-hidden">
                                                    <div
                                                        className="bg-gradient-to-r from-yellow-500 to-orange-500 h-full rounded-full transition-all duration-1000 ease-out"
                                                        style={{ width: `${module.progress}%` }}
                                                    ></div>
                                                </div>
                                            </div>

                                            {isExpanded && module.lessons && (
                                                <>
                                                    {/* Action Buttons */}
                                                    <div className="px-5 pb-4 flex gap-3 bg-gradient-to-b from-slate-50/50 to-transparent dark:from-slate-800/30 dark:to-transparent">
                                                        <button
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                handleDownloadTrainingPDF(module.id, module.title);
                                                            }}
                                                            className="flex-1 px-4 py-2.5 bg-gradient-to-r from-yellow-600 to-orange-600 hover:from-yellow-700 hover:to-orange-700 text-white text-sm font-semibold rounded-lg transition-all duration-300 flex items-center justify-center gap-2 shadow-lg shadow-yellow-500/20 hover:shadow-xl hover:shadow-yellow-500/30 hover:-translate-y-0.5"
                                                        >
                                                            <Download size={16} />
                                                            Study Guide
                                                        </button>
                                                        <button
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                handleOpenVideo(module.id);
                                                            }}
                                                            className="flex-1 px-4 py-2.5 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white text-sm font-semibold rounded-lg transition-all duration-300 flex items-center justify-center gap-2 shadow-lg shadow-red-500/30 hover:shadow-xl shadow-red-500/40 hover:-translate-y-0.5"
                                                        >
                                                            <Youtube size={16} />
                                                            Watch on YouTube
                                                        </button>
                                                    </div>

                                                    {/* Lessons Content */}
                                                    <div className="px-5 pb-5 space-y-3">
                                                        {module.lessons.map((lesson, index) => (
                                                            <div
                                                                key={index}
                                                                className="p-4 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-yellow-300 dark:hover:border-yellow-700 transition-all duration-300 hover:shadow-md group/lesson"
                                                            >
                                                                <div className="flex items-start gap-3">
                                                                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center flex-shrink-0 shadow-md">
                                                                        <Play size={12} className="text-white fill-white" />
                                                                    </div>
                                                                    <div className="flex-1">
                                                                        <p className="text-sm font-bold text-slate-900 dark:text-white mb-2 group-hover/lesson:text-orange-600 dark:group-hover/lesson:text-orange-400 transition-colors">
                                                                            {lesson.name}
                                                                        </p>
                                                                        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed italic">
                                                                            &quot;{lesson.content}&quot;
                                                                        </p>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}

HelpSupport.getLayout = function getLayout(page: React.ReactElement) {
    return <DriverLayout>{page}</DriverLayout>;
};
