import React from 'react';
import { FaArrowRight, FaHotel, FaCalendarAlt, FaUsers, FaConciergeBell, FaChartLine, FaCreditCard, FaShieldAlt } from 'react-icons/fa';
import { BrowserRouter as Router, Link } from 'react-router-dom';

const HomePage = () => {
  return (
    <Router>
      <div className="min-h-screen bg-white">
        {/* Hero Section */}
        <section className="relative bg-gradient-to-r from-indigo-600 to-blue-700 pt-32 pb-20 mt-2">
          <div className="absolute inset-0 opacity-10 bg-[url('/hotel-pattern.png')] bg-repeat"></div>
          <div className="max-w-7xl mx-auto px-6 relative z-10">
            <div className="flex flex-col md:flex-row items-center justify-between">
              <div className="md:w-1/2 mb-10 md:mb-0">
                <h1 className="text-4xl md:text-5xl font-bold text-white leading-tight mb-4">
                  Enterprise Hotel Management Solution
                </h1>
                <p className="text-xl text-indigo-100 mb-8 max-w-lg">
                  Elevate guest experiences and optimize operations with our comprehensive, data-driven hotel management platform.
                </p>
                <div className="flex flex-wrap gap-4">
                  <Link 
                    to="#" 
                    className="inline-flex items-center px-6 py-3 bg-white text-indigo-700 rounded-lg font-medium shadow-lg hover:bg-indigo-50 transition duration-300"
                  >
                    Request Demo
                    <FaArrowRight className="ml-2" />
                  </Link>
                  <Link 
                    to="#" 
                    className="inline-flex items-center px-6 py-3 bg-transparent border-2 border-white text-white rounded-lg font-medium hover:bg-white/10 transition duration-300"
                  >
                    Watch Video
                  </Link>
                </div>
                <div className="mt-8 flex items-center">
                  <div className="flex -space-x-2">
                    {[1, 2, 3, 4].map((i) => (
                      <div key={i} className={`w-8 h-8 rounded-full border-2 border-indigo-600 bg-indigo-${i*100} flex items-center justify-center`}>
                        <span className="text-xs text-white font-bold">{i}</span>
                      </div>
                    ))}
                  </div>
                  <p className="ml-4 text-indigo-100 text-sm">Trusted by over 500+ hotels worldwide</p>
                </div>
              </div>
              <div className="md:w-1/2 flex justify-center">
                <img 
                  src="/src/assets/hotel_image.jpg" 
                  alt="Hotel Management System Dashboard" 
                  className="rounded-lg shadow-2xl max-w-full h-auto"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Stats Section */}
        <section className="bg-white py-8">
          <div className="max-w-7xl mx-auto px-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
              <div className="p-4">
                <p className="text-3xl font-bold text-indigo-700">500+</p>
                <p className="text-gray-600">Hotels Worldwide</p>
              </div>
              <div className="p-4">
                <p className="text-3xl font-bold text-indigo-700">98%</p>
                <p className="text-gray-600">Client Satisfaction</p>
              </div>
              <div className="p-4">
                <p className="text-3xl font-bold text-indigo-700">25%</p>
                <p className="text-gray-600">Revenue Increase</p>
              </div>
              <div className="p-4">
                <p className="text-3xl font-bold text-indigo-700">10+</p>
                <p className="text-gray-600">Years Experience</p>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-20 bg-gray-50">
          <div className="max-w-7xl mx-auto px-6">
            <div className="text-center mb-16">
              <p className="text-indigo-700 font-semibold mb-2">COMPREHENSIVE SOLUTION</p>
              <h2 className="text-3xl font-bold text-gray-800 mb-4">All-in-One Hotel Management Platform</h2>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                Our enterprise-grade system unifies all aspects of hotel management into a single, powerful platform
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {/* Feature Card 1 */}
              <div className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-shadow duration-300 border-t-4 border-indigo-600">
                <div className="p-6">
                  <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center mb-4">
                    <FaHotel className="text-indigo-600 text-xl" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-800 mb-2">Property Management</h3>
                  <p className="text-gray-600">
                    Centralized control of your properties, rooms, and facilities with real-time availability tracking.
                  </p>
                  <Link to="#" className="mt-4 inline-block text-indigo-600 hover:text-indigo-800 font-medium">Learn more &rarr;</Link>
                </div>
              </div>

              {/* Feature Card 2 */}
              <div className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-shadow duration-300 border-t-4 border-blue-600">
                <div className="p-6">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                    <FaCalendarAlt className="text-blue-600 text-xl" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-800 mb-2">Reservation System</h3>
                  <p className="text-gray-600">
                    Streamlined booking management with automated confirmation, modifications, and cancellation workflows.
                  </p>
                  <Link to="#" className="mt-4 inline-block text-indigo-600 hover:text-indigo-800 font-medium">Learn more &rarr;</Link>
                </div>
              </div>

              {/* Feature Card 3 */}
              <div className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-shadow duration-300 border-t-4 border-green-600">
                <div className="p-6">
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                    <FaUsers className="text-green-600 text-xl" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-800 mb-2">Guest Experience</h3>
                  <p className="text-gray-600">
                    Comprehensive guest profiles with preference tracking, loyalty management, and personalized service delivery.
                  </p>
                  <Link to="#" className="mt-4 inline-block text-indigo-600 hover:text-indigo-800 font-medium">Learn more &rarr;</Link>
                </div>
              </div>

              {/* Feature Card 4 */}
              <div className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-shadow duration-300 border-t-4 border-yellow-600">
                <div className="p-6">
                  <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center mb-4">
                    <FaConciergeBell className="text-yellow-600 text-xl" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-800 mb-2">Service Orchestration</h3>
                  <p className="text-gray-600">
                    Integrated management of all hospitality services including dining, housekeeping, and concierge requests.
                  </p>
                  <Link to="#" className="mt-4 inline-block text-indigo-600 hover:text-indigo-800 font-medium">Learn more &rarr;</Link>
                </div>
              </div>

              {/* Feature Card 5 */}
              <div className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-shadow duration-300 border-t-4 border-purple-600">
                <div className="p-6">
                  <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
                    <FaChartLine className="text-purple-600 text-xl" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-800 mb-2">Business Intelligence</h3>
                  <p className="text-gray-600">
                    Advanced analytics dashboard with customizable reports, KPI tracking, and predictive occupancy modeling.
                  </p>
                  <Link to="#" className="mt-4 inline-block text-indigo-600 hover:text-indigo-800 font-medium">Learn more &rarr;</Link>
                </div>
              </div>

              {/* Feature Card 6 */}
              <div className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-shadow duration-300 border-t-4 border-red-600">
                <div className="p-6">
                  <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center mb-4">
                    <FaCreditCard className="text-red-600 text-xl" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-800 mb-2">Financial Management</h3>
                  <p className="text-gray-600">
                    Integrated payment processing, invoicing, accounting, and revenue management tools with PCI compliance.
                  </p>
                  <Link to="#" className="mt-4 inline-block text-indigo-600 hover:text-indigo-800 font-medium">Learn more &rarr;</Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Testimonial Section */}
        <section className="py-20 bg-white">
          <div className="max-w-7xl mx-auto px-6">
            <div className="text-center mb-16">
              <p className="text-indigo-700 font-semibold mb-2">CLIENT SUCCESS</p>
              <h2 className="text-3xl font-bold text-gray-800 mb-4">Trusted by Leading Hotels</h2>
            </div>
            
            <div className="bg-gray-100 rounded-2xl p-8 shadow-lg">
              <div className="flex flex-col md:flex-row items-center">
                <div className="md:w-1/3 mb-6 md:mb-0">
                  <img 
                    src="/src/assets/client.jpg" 
                    alt="Hotel Client" 
                    className="rounded-lg w-full h-auto"
                  />
                </div>
                <div className="md:w-2/3 md:pl-10">
                  <svg className="h-12 w-12 text-indigo-600 mb-4" fill="currentColor" viewBox="0 0 32 32">
                    <path d="M9.352 4C4.456 7.456 1 13.12 1 19.36c0 5.088 3.072 8.064 6.624 8.064 3.36 0 5.856-2.688 5.856-5.856 0-3.168-2.208-5.472-5.088-5.472-.576 0-1.344.096-1.536.192.48-3.264 3.552-7.104 6.624-9.024L9.352 4zm16.512 0c-4.8 3.456-8.256 9.12-8.256 15.36 0 5.088 3.072 8.064 6.624 8.064 3.264 0 5.856-2.688 5.856-5.856 0-3.168-2.304-5.472-5.184-5.472-.576 0-1.248.096-1.44.192.48-3.264 3.456-7.104 6.528-9.024L25.864 4z" />
                  </svg>
                  <p className="text-lg text-gray-700 mb-6">
                    Implementing HMS Pro has transformed our hotel operations. We've seen a 30% increase in staff efficiency and a remarkable improvement in guest satisfaction scores. The system paid for itself within the first six months.
                  </p>
                  <div>
                    <h4 className="font-bold text-gray-900">Sarah Johnson</h4>
                    <p className="text-gray-600">Operations Director, Grand Plaza Hotel</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Security Section */}
        <section className="py-16 bg-gray-50">
          <div className="max-w-7xl mx-auto px-6">
            <div className="flex flex-col md:flex-row items-center gap-12">
              <div className="md:w-1/2">
                <img 
                  src="/src/assets/security.jpg" 
                  alt="Enterprise Security" 
                  className="rounded-lg shadow-lg"
                />
              </div>
              <div className="md:w-1/2">
                <p className="text-indigo-700 font-semibold mb-2">ENTERPRISE-GRADE SECURITY</p>
                <h2 className="text-3xl font-bold text-gray-800 mb-6">Your Data, Protected</h2>
                <p className="text-gray-600 mb-8">
                  We understand the sensitive nature of hotel and guest data. Our platform is built with multi-layered security protocols to ensure your information is always protected.
                </p>
                <div className="space-y-4">
                  <div className="flex items-start">
                    <div className="flex-shrink-0">
                      <FaShieldAlt className="h-6 w-6 text-indigo-600" />
                    </div>
                    <div className="ml-4">
                      <h3 className="text-lg font-medium text-gray-800">PCI DSS Compliant</h3>
                      <p className="mt-1 text-gray-600">
                        Our payment processing meets all Payment Card Industry Data Security Standards.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start">
                    <div className="flex-shrink-0">
                      <FaShieldAlt className="h-6 w-6 text-indigo-600" />
                    </div>
                    <div className="ml-4">
                      <h3 className="text-lg font-medium text-gray-800">GDPR Compliance</h3>
                      <p className="mt-1 text-gray-600">
                        Full adherence to global data protection regulations for guest information.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start">
                    <div className="flex-shrink-0">
                      <FaShieldAlt className="h-6 w-6 text-indigo-600" />
                    </div>
                    <div className="ml-4">
                      <h3 className="text-lg font-medium text-gray-800">End-to-End Encryption</h3>
                      <p className="mt-1 text-gray-600">
                        All data is encrypted in transit and at rest using industry-leading protocols.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="bg-gradient-to-r from-indigo-800 to-blue-900 py-20">
          <div className="max-w-7xl mx-auto px-6 text-center">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Elevate Your Hotel Management Today</h2>
            <p className="text-xl text-blue-100 mb-10 max-w-2xl mx-auto">
              Join hundreds of successful hotels already optimizing their operations with HMS Pro.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <Link 
                to="#" 
                className="px-8 py-4 bg-white text-indigo-700 rounded-lg font-bold shadow-lg hover:bg-indigo-50 transition duration-300"
              >
                Schedule a Demo
              </Link>
              <Link 
                to="#" 
                className="px-8 py-4 bg-transparent border-2 border-white text-white rounded-lg font-bold hover:bg-white/10 transition duration-300"
              >
                Contact Sales
              </Link>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="bg-gray-800 text-gray-300 py-12">
          <div className="max-w-7xl mx-auto px-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              <div>
                <h3 className="font-bold text-white text-lg mb-4">Product</h3>
                <ul className="space-y-2">
                  <li><Link to="#" className="hover:text-white transition">Features</Link></li>
                  <li><Link to="#" className="hover:text-white transition">Solutions</Link></li>
                  <li><Link to="#" className="hover:text-white transition">Integrations</Link></li>
                  <li><Link to="#" className="hover:text-white transition">Pricing</Link></li>
                </ul>
              </div>
              <div>
                <h3 className="font-bold text-white text-lg mb-4">Resources</h3>
                <ul className="space-y-2">
                  <li><Link to="#" className="hover:text-white transition">Documentation</Link></li>
                  <li><Link to="#" className="hover:text-white transition">Blog</Link></li>
                  <li><Link to="#" className="hover:text-white transition">Case Studies</Link></li>
                  <li><Link to="#" className="hover:text-white transition">Support</Link></li>
                </ul>
              </div>
              <div>
                <h3 className="font-bold text-white text-lg mb-4">Company</h3>
                <ul className="space-y-2">
                  <li><Link to="#" className="hover:text-white transition">About</Link></li>
                  <li><Link to="#" className="hover:text-white transition">Careers</Link></li>
                  <li><Link to="#" className="hover:text-white transition">Partners</Link></li>
                  <li><Link to="#" className="hover:text-white transition">Contact</Link></li>
                </ul>
              </div>
              <div>
                <h3 className="font-bold text-white text-lg mb-4">Connect</h3>
                <div className="flex space-x-4 mb-4">
                  <Link to="#" className="hover:text-white transition">
                    <span className="sr-only">Facebook</span>
                    <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                      <path fillRule="evenodd" d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" clipRule="evenodd"></path>
                    </svg>
                  </Link>
                  <Link to="#" className="hover:text-white transition">
                    <span className="sr-only">Twitter</span>
                    <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M8.29 20.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0022 5.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.072 4.072 0 012.8 9.713v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 012 18.407a11.616 11.616 0 006.29 1.84"></path>
                    </svg>
                  </Link>
                  <Link to="#" className="hover:text-white transition">
                    <span className="sr-only">LinkedIn</span>
                    <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
                    </svg>
                  </Link>
                </div>
                <p className="text-sm text-gray-400">
                  Subscribe to our newsletter for the latest updates.
                </p>
                <form className="mt-4 flex">
                  <input type="email" placeholder="Email address" className="px-4 py-2 w-full rounded-l-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                  <button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-r-lg transition duration-300">
                    Subscribe
                  </button>
                </form>
              </div>
            </div>
            <div className="border-t border-gray-700 mt-12 pt-8 flex flex-col md:flex-row justify-between items-center">
              <p>&copy; 2025 HMS Pro. All rights reserved.</p>
              <div className="flex space-x-6 mt-4 md:mt-0">
                <Link to="#" className="text-sm hover:text-white transition">Privacy Policy</Link>
                <Link to="#" className="text-sm hover:text-white transition">Terms of Service</Link>
                <Link to="#" className="text-sm hover:text-white transition">Cookie Policy</Link>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </Router>
  );
};

export default HomePage;