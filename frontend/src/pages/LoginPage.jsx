import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, Mail, Eye, EyeOff, ArrowLeft } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';
import LoadingSpinner from '../components/shared/LoadingSpinner';
import campusImage from '../assets/images/main campus 3.jpg';
import uewLogo from '../assets/images/uew logo 2.jpg';

const LoginPage = () => {
  const [credentials, setCredentials] = useState({
    email: '',
    password: ''
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const { login, user } = useAuth();
  const navigate = useNavigate();

  // ✅ Redirect ONLY when user is already authenticated
  useEffect(() => {
    if (user) {
      navigate('/dashboard', { replace: true });
    }
  }, [user, navigate]);

  // Validate email format
  const validateEmail = (email) => {
    if (!email) return 'Email is required';
    if (!email.endsWith('@uew.edu.gh')) {
      return 'Please use a valid institutional email (must end with @uew.edu.gh)';
    }
    return '';
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setCredentials((prev) => ({
      ...prev,
      [name]: value
    }));

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrors({});

    // Client-side validation
    const newErrors = {};
    const emailError = validateEmail(credentials.email);

    if (emailError) newErrors.email = emailError;
    if (!credentials.password) newErrors.password = 'Password is required';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      setLoading(false);
      return;
    }

    try {
      // ✅ Call login from AuthContext
      const response = await login(credentials.email, credentials.password);

      // ✅ Store tokens with BOTH naming conventions for compatibility
      if (response?.access && response?.refresh) {
        // Primary naming (camelCase)
        localStorage.setItem('accessToken', response.access);
        localStorage.setItem('refreshToken', response.refresh);
        
        // Secondary naming (snake_case) - for compatibility
        localStorage.setItem('access_token', response.access);
        localStorage.setItem('refresh_token', response.refresh);
      }

      // ✅ Store user data
      if (response?.user) {
        localStorage.setItem('user', JSON.stringify(response.user));
      }

      toast.success('Login successful');
      navigate('/dashboard', { replace: true });

    } catch (err) {
      console.error('Login error:', err);
      
      // Extract error message
      let message = 'Login failed. Please check your credentials.';
      
      if (err?.response?.data?.error) {
        message = err.response.data.error;
      } else if (err?.response?.data?.detail) {
        message = err.response.data.detail;
      } else if (err?.response?.status === 401) {
        message = 'Invalid email or password';
      } else if (err?.response?.status === 400) {
        message = 'Invalid request format';
      } else if (err?.response?.status === 403) {
        message = 'Access forbidden. Please contact administrator.';
      } else if (err?.message?.includes('Network Error')) {
        message = 'Network error. Please check your connection.';
      }

      setErrors({ form: message });
      toast.error(message);
      
      // Clear any stale tokens on failed login
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
      localStorage.removeItem('user');
      
    } finally {
      setLoading(false);
    }
  };

  // Check for existing tokens on mount (debug)
  useEffect(() => {
    const hasTokens = localStorage.getItem('accessToken') || localStorage.getItem('access_token');
    if (hasTokens && !user) {
      console.log('Found tokens but no user in context');
    }
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative">
      {/* Background */}
      <div
        className="absolute inset-0 z-0"
        style={{
          backgroundImage: `url(${campusImage})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center'
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-uew-blue/80 via-uew-blue/75 to-uew-red/60"></div>
      </div>

      {/* Back */}
      <Link
        to="/"
        className="absolute top-6 left-6 z-20 flex items-center text-white"
      >
        <ArrowLeft className="w-5 h-5 mr-2" />
        Back to Home
      </Link>

      {/* Card */}
      <div className="relative z-10 w-full max-w-sm">
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          {/* Header */}
          <div className="p-6 text-center">
            <div className="flex justify-center mb-3">
              <img src={uewLogo} alt="UEW Logo" className="w-14" />
            </div>

            <h1 className="text-2xl font-bold">IT DMS Portal</h1>
            <p className="text-sm text-gray-500">
              University of Education, Winneba
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-6 space-y-5">
            {errors.form && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-sm text-red-700">{errors.form}</p>
              </div>
            )}

            {/* Email */}
            <div>
              <label className="text-sm font-medium text-gray-700">Email</label>
              <div className="relative mt-1">
                <Mail className="absolute left-3 top-3 text-gray-400" size={18} />
                <input
                  type="email"
                  name="email"
                  value={credentials.email}
                  onChange={handleInputChange}
                  placeholder="example@uew.edu.gh"
                  className={`w-full pl-10 p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.email ? 'border-red-500 bg-red-50' : 'border-gray-300'
                  }`}
                  required
                />
              </div>
              {errors.email ? (
                <p className="text-sm text-red-600 mt-1">{errors.email}</p>
              ) : (
                <p className="text-xs text-gray-500 mt-1">
                  Use your institutional email (ends with @uew.edu.gh)
                </p>
              )}
            </div>

            {/* Password */}
            <div>
              <label className="text-sm font-medium text-gray-700">Password</label>
              <div className="relative mt-1">
                <Lock className="absolute left-3 top-3 text-gray-400" size={18} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={credentials.password}
                  onChange={handleInputChange}
                  placeholder="Enter your password"
                  className={`w-full pl-10 pr-10 p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.password ? 'border-red-500 bg-red-50' : 'border-gray-300'
                  }`}
                  required
                />
                <button
                  type="button"
                  className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.password && (
                <p className="text-sm text-red-600 mt-1">{errors.password}</p>
              )}
            </div>

            {/* Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 text-white p-3 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors font-medium flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <LoadingSpinner size="small" color="white" />
                  <span>Signing In...</span>
                </>
              ) : (
                'Sign In'
              )}
            </button>

            
          </form>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;