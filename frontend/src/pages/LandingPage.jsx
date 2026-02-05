import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Shield, ArrowRight, Cloud, Lock, 
  Mail, Phone, MapPin, Building2
} from 'lucide-react';
import LoadingSpinner from '../components/shared/LoadingSpinner';

// Import images
import campusMain from '../assets/images/main campus 3.jpg';
import uewLogo from '../assets/images/uew logo 2.jpg';

const LandingPage = () => {
  const [isLoadingAccess, setIsLoadingAccess] = useState(false);
  const navigate = useNavigate();

  const handleAccessSystem = () => {
    setIsLoadingAccess(true);
    // Simulate brief delay for smooth transition
    setTimeout(() => {
      navigate('/login');
    }, 500);
  };

  return (
    <div className="min-h-screen font-sans">
      {/* Background Container */}
      <div className="fixed inset-0 z-0">
        <div className="absolute inset-0 bg-uew-blue" />
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url(${campusMain})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-br from-uew-blue/70 via-uew-blue/60 to-uew-red/50" />
      </div>

      {/* Main Content */}
      <div className="relative z-10">

        {/* Hero Section */}
        <section className="min-h-screen flex flex-col items-center justify-center px-4 pt-16 pb-20">
          <div className="max-w-7xl w-full mx-auto">

            {/* Logo Area */}
            <div className="flex justify-center mb-16">
              <div className="bg-white/95 rounded-3xl p-8 shadow-2xl border border-white">
                <div className="flex flex-col md:flex-row items-center gap-8">

                  <div className="w-32 h-32 rounded-full bg-white p-3 overflow-hidden border-4 border-uew-blue">
                    <img 
                      src={uewLogo} 
                      alt="UEW Logo" 
                      className="w-full h-full object-contain"
                    />
                  </div>

                  <div className="text-center md:text-left">
                    <h1 className="text-3xl font-bold text-uew-blue">
                      University of Education
                    </h1>
                    <p className="text-xl text-uew-red">Winneba</p>

                    <div className="inline-block mt-2 bg-gradient-to-r from-uew-blue to-uew-red px-6 py-2 rounded-full">
                      <p className="text-lg font-bold text-white">
                        IT Directorate
                      </p>
                    </div>
                  </div>

                </div>
              </div>
            </div>

            {/* Title */}
            <div className="text-center mb-16">
              <h2 className="text-5xl font-bold text-white mb-6">
                Document Management System
              </h2>
              <p className="text-xl text-white max-w-3xl mx-auto">
                Secure, efficient document management for institutional operations
              </p>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-6 justify-center">

              <button
                onClick={handleAccessSystem}
                disabled={isLoadingAccess}
                className="group bg-white text-uew-blue px-10 py-4 rounded-xl font-bold text-lg hover:shadow-2xl transition-all duration-300 inline-flex items-center justify-center min-w-[240px] disabled:opacity-80 disabled:cursor-not-allowed"
              >
                {isLoadingAccess ? (
                  <>
                    <LoadingSpinner size="small" color="uew-blue" />
                    <span className="ml-3">Loading...</span>
                  </>
                ) : (
                  <>
                    <Shield className="mr-3 w-5 h-5" />
                    Access System
                    <ArrowRight className="ml-3 w-5 h-5 group-hover:translate-x-2 transition-transform" />
                  </>
                )}
              </button>

              <Link
                to="/demo"
                className="group bg-uew-blue/90 border-2 border-white text-white px-10 py-4 rounded-xl font-bold text-lg hover:bg-uew-blue transition-all duration-300 inline-flex items-center justify-center min-w-[240px]"
              >
                Schedule Demo
                <ArrowRight className="ml-3 w-5 h-5 group-hover:translate-x-2 transition-transform" />
              </Link>

            </div>

          </div>
        </section>

        {/* Institutional Impact Section */}
        <section className="py-20 px-4">
          <div className="max-w-7xl mx-auto">

            <div className="bg-white/95 rounded-3xl p-12 shadow-2xl">

              <div className="text-center mb-12">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-r from-uew-blue to-uew-red mb-6">
                  <Building2 className="w-8 h-8 text-white" />
                </div>

                <h2 className="text-4xl font-bold text-gray-900 mb-4">
                  Institutional Impact
                </h2>

                <p className="text-xl text-gray-700">
                  Enhancing operational efficiency across UEW departments
                </p>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">

                <div>
                  <div className="text-4xl font-bold text-uew-blue">95%</div>
                  <p>Document Retrieval</p>
                </div>

                <div>
                  <div className="text-4xl font-bold text-uew-red">40%</div>
                  <p>Cost Reduction</p>
                </div>

                <div>
                  <div className="text-4xl font-bold text-uew-blue">100%</div>
                  <p>Compliance</p>
                </div>

                <div>
                  <div className="text-4xl font-bold text-uew-red">85%</div>
                  <p>Productivity</p>
                </div>

              </div>

              <div className="mt-12 pt-8 border-t flex justify-center gap-8 flex-wrap">

                <div className="flex items-center gap-2">
                  <Shield className="text-uew-blue" />
                  ISO 27001 Certified
                </div>

                <div className="flex items-center gap-2">
                  <Lock className="text-uew-blue" />
                  GDPR Compliant
                </div>

                <div className="flex items-center gap-2">
                  <Cloud className="text-uew-blue" />
                  Cloud Native
                </div>

              </div>

            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="bg-black/70 pt-16 pb-12 px-4">

          <div className="max-w-7xl mx-auto grid lg:grid-cols-3 gap-12 mb-12">

            {/* University Info */}
            <div className="bg-white rounded-2xl p-6">
              <h3 className="font-bold text-lg mb-3">
                University of Education, Winneba
              </h3>
              <p>IT Directorate</p>
              <p>Providing secure document management solutions.</p>
            </div>

            {/* Contact */}
            <div className="bg-white rounded-2xl p-6">
              <h3 className="font-bold text-lg mb-4">Contact</h3>

              <p className="flex items-center gap-2">
                <Phone size={18} /> +233 302 712 775
              </p>

              <p className="flex items-center gap-2">
                <Mail size={18} /> it-support@uew.edu.gh
              </p>

              <p className="flex items-center gap-2">
                <MapPin size={18} /> North Campus, Winneba
              </p>
            </div>

            {/* Quick Links */}
            <div className="bg-white rounded-2xl p-6">
              <h3 className="font-bold text-lg mb-4">Quick Links</h3>

              <Link to="/login" className="block text-uew-blue">System Login</Link>
              <Link to="/support" className="block text-uew-blue">Technical Support</Link>
              <Link to="/privacy" className="block text-uew-blue">Privacy Policy</Link>
            </div>

          </div>

          <div className="bg-white rounded-2xl p-6 text-center">
            <p>© {new Date().getFullYear()} University of Education, Winneba</p>
            <p>Document Management System v2.0</p>
          </div>

        </footer>

      </div>
    </div>
  );
};

export default LandingPage;
