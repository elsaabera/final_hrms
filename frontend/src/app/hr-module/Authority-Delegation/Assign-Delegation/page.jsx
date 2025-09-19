"use client";

import { useState, useEffect, Component, useId } from "react";
import { motion, AnimatePresence } from "framer-motion";
import AsyncSelect from 'react-select/async';
import { authFetch } from '@/utils/authFetch';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { FiBell, FiX, FiTrash2 } from "react-icons/fi";

// Error Boundary Component
class ErrorBoundary extends Component {
  state = { hasError: false, error: null };

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught an error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-6 text-red-600">
          <h2>Something went wrong.</h2>
          <p>{this.state.error?.message || "Unknown error occurred."}</p>
          <button
            className="mt-4 bg-blue-500 text-white py-2 px-4 rounded"
            onClick={() => window.location.reload()}
          >
            Reload Page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

// HomeThree Component (File Upload Section)
function HomeThree({ onFileSelect, selectedFile }) {
  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        when: "beforeChildren",
        staggerChildren: 0.1,
      },
    },
  };

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      onFileSelect(file);
    } else {
      onFileSelect(null);
    }
  };

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="bg-white/80 backdrop-blur-lg rounded-xl border border-[#3c8dbc]/30 shadow-xl overflow-hidden p-6 mb-6"
    >
      <div className="w-full max-w-6xl">
        <h2 className="text-lg font-semibold text-gray-600 mb-4">
          Supportive File Information ፡
        </h2>
        <div className="space-y-4">
          <div className="bg-gray-100 border border-gray-300 rounded-lg p-4 flex-1">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="bg-gray-100 border border-gray-300 rounded-lg p-4 flex-1">
                <div className="flex flex-col h-full">
                  <div className="flex items-center space-x-2 mb-4 flex-wrap">
                    <label htmlFor="file-upload-input" className="bg-gray-200 text-blue-600 font-semibold py-2 px-4 rounded-lg flex items-center space-x-2 hover:bg-gray-300 cursor-pointer">
                      <span className="text-xl">+</span>
                      <span>Browse File</span>
                      <input id="file-upload-input" type="file" className="hidden" onChange={handleFileChange} />
                    </label>
                    {selectedFile && (
                      <button
                        type="button"
                        onClick={() => {
                          onFileSelect(null);
                          const fileInput = document.getElementById('file-upload-input');
                          if (fileInput) {
                            fileInput.value = "";
                          }
                        }}
                        className="bg-red-100 text-red-600 font-semibold py-2 px-4 rounded-lg flex items-center space-x-2 hover:bg-red-200"
                      >
                        <span className="text-xl">×</span>
                        <span>Clear Selection</span>
                      </button>
                    )}
                  </div>
                  {selectedFile && (
                    <div className="mt-2 text-sm text-gray-700">
                      Selected file: <strong>{selectedFile.name}</strong> ({(selectedFile.size / 1024).toFixed(2)} KB)
                    </div>
                  )}
                  <div className="flex-grow"></div>
                </div>
              </div>
              <div className="bg-gray-100 border border-gray-300 rounded-lg p-4 flex-1">
                <div className="flex flex-col h-full">
                  <div className="flex justify-end items-center mb-4">
                    <span className="text-gray-600 mr-2">(1 of 1)</span>
                    <button className="text-gray-400 hover:text-gray-600">«</button>
                    <button className="text-gray-400 hover:text-gray-600 ml-1">{'<'}</button>
                    <button className="text-gray-400 hover:text-gray-600 ml-1">{'>'}</button>
                    <button className="text-gray-400 hover:text-gray-600 ml-1">»</button>
                  </div>
                  <div className="flex-grow flex items-center justify-center">
                    <div className="text-center text-gray-600">
                      {selectedFile ? `Preview for ${selectedFile.name} (if applicable)` : "No file selected for preview."}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

// HomeTwo Component (Delegatee and Date/Reason inputs)
function HomeTwo({
  delegatorName,
  delegateeData,
  setDelegateeData,
  delegationData,
  setDelegationData,
  loadEmployeeOptions,
  delegateeSelectValue,
  setDelegateeSelectValue,
  instanceId
}) {
  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        when: "beforeChildren",
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
    },
  };

  useEffect(() => {
    setDelegationData(prev => ({ ...prev, user: delegatorName || "" }));
  }, [delegatorName, setDelegationData]);

  const handleDelegateeSelect = async (selectedOption) => {
    setDelegateeSelectValue(selectedOption);
    if (selectedOption && selectedOption.value) {
      try {
        const response = await authFetch(`http://localhost:8080/api/employees/${selectedOption.value}/delegation-details`);
        const { employeeName, employeeId, department } = await response.json();
        setDelegateeData({
          delegateeName: employeeName || "",
          delegateeId: employeeId || "",
          department: department || "",
        });
        setDelegationData(prev => ({ ...prev, delegateeId: employeeId || "" }));
      } catch (error) {
        toast.error(`Failed to fetch delegatee details: ${error.message}`);
        setDelegateeData({ delegateeName: "", delegateeId: "", department: "" });
        setDelegationData(prev => ({ ...prev, delegateeId: "" }));
        setDelegateeSelectValue(null);
      }
    } else {
      setDelegateeData({ delegateeName: "", delegateeId: "", department: "" });
        setDelegationData(prev => ({ ...prev, delegateeId: "" }));
        setDelegateeSelectValue(null);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setDelegationData(prev => ({ ...prev, [name]: value }));
  };

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="bg-white/80 backdrop-blur-lg rounded-xl border border-[#3c8dbc]/30 shadow-xl overflow-hidden p-6 mb-6 min-h-[400px]"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4 ml-14">
          <motion.div variants={itemVariants}>
            <label className="block text-sm font-medium text-gray-700 mb-1">Delegatee Name :</label>
            <AsyncSelect
              instanceId={instanceId}
              className="w-3/4"
              cacheOptions
              defaultOptions={[{ value: "", label: "Start typing to search..." }]}
              loadOptions={loadEmployeeOptions}
              onChange={handleDelegateeSelect}
              value={delegateeSelectValue}
              placeholder="Search by ID or Name"
              isClearable
              styles={{
                control: (provided) => ({ ...provided, borderColor: '#d1d5db', borderRadius: '0.375rem', padding: '0.1rem', '&:hover': { borderColor: '#3c8dbc' }, boxShadow: 'none' }),
                menu: (provided) => ({ ...provided, zIndex: 9999 }),
                option: (provided, state) => ({ ...provided, backgroundColor: state.isSelected ? '#3c8dbc' : state.isFocused ? '#e6f0fa' : 'white', color: state.isSelected ? 'white' : '#374151' }),
              }}
            />
          </motion.div>
          <motion.div variants={itemVariants}>
            <label className="block text-sm font-medium text-gray-700 mb-1">Department ፡</label>
            <input type="text" value={delegateeData.department} className="w-3/4 p-2 border border-gray-300 rounded-md bg-gray-100 text-gray-600 cursor-not-allowed" readOnly />
          </motion.div>
          <motion.div variants={itemVariants}>
            <label className="block text-sm font-medium text-gray-700 mb-1">From Date :</label>
            <input type="date" name="fromDate" value={delegationData.fromDate} onChange={handleInputChange} className="w-3/4 p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#3c8dbc] transition-all duration-200" />
          </motion.div>
          <motion.div variants={itemVariants}>
            <label className="block text-sm font-medium text-gray-700 mb-1">Request Date :</label>
            <input type="date" name="requestDate" value={delegationData.requestDate} onChange={handleInputChange} className="w-3/4 p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#3c8dbc] transition-all duration-200" />
          </motion.div>
          <motion.div variants={itemVariants}>
            <label className="block text-sm font-medium text-gray-700 mb-1">User :</label>
            <input type="text" value={delegationData.user} className="w-3/4 p-2 border border-gray-300 rounded-md bg-gray-100 text-gray-600 cursor-not-allowed" readOnly />
          </motion.div>
        </div>
        <div className="space-y-4 ml-14">
          <motion.div variants={itemVariants}>
            <label className="block text-sm font-medium text-gray-700 mb-1">Delegatee ID :</label>
            <input type="text" value={delegateeData.delegateeId} className="w-3/4 p-2 border border-gray-300 rounded-md bg-gray-100 text-gray-600 cursor-not-allowed" readOnly />
          </motion.div>
          <motion.div variants={itemVariants}>
            <label className="block text-sm font-medium text-gray-700 mb-1">Position ፡</label>
            <input type="text" value={delegateeData.department} className="w-3/4 p-2 border border-gray-300 rounded-md bg-gray-100 text-gray-600 cursor-not-allowed" readOnly />
          </motion.div>
          <motion.div variants={itemVariants}>
            <label className="block text-sm font-medium text-gray-700 mb-1">To Date:</label>
            <input type="date" name="toDate" value={delegationData.toDate} onChange={handleInputChange} className="w-3/4 p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#3c8dbc] transition-all duration-200" />
          </motion.div>
          <motion.div variants={itemVariants}>
            <label className="block text-sm font-medium text-gray-700 mb-1">Reason :</label>
            <textarea 
              name="requesterNotice" 
              value={delegationData.requesterNotice} 
              onChange={handleInputChange} 
              className="w-3/4 p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#3c8dbc] transition-all duration-200"
              rows={4}
            />
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}

// AssignDelegation Component (Main component managing state and save logic)
export default function AssignDelegation() {
  const delegatorSelectId = useId();
  const delegateeSelectId = useId();
  const [delegatorData, setDelegatorData] = useState({ delegatorName: "", delegatorId: "", department: "" });
  const [delegateeData, setDelegateeData] = useState({ delegateeName: "", delegateeId: "", department: "" });
  const [powerDelegationFile, setPowerDelegationFile] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [delegatorSelectValue, setDelegatorSelectValue] = useState(null);
  const [delegateeSelectValue, setDelegateeSelectValue] = useState(null);
  const [unreadNotificationsCount, setUnreadNotificationsCount] = useState(0);

  const [delegationData, setDelegationData] = useState({
    fromDate: "",
    toDate: "",
    requesterNotice: "",
    status: "Pending",
    delegateeId: "",
    delegatorId: "",
    requestDate: "",
    doctRete: "",
    user: "",
  });

  // This useEffect hook runs once on component mount to load the logged-in user's data,
  // just like the profile page.
  useEffect(() => {
    const loadInitialDelegator = async () => {
      // 1. Get user info from localStorage and extract empId.
      let employeeId = null;
      try {
        const user = JSON.parse(localStorage.getItem("user") || "{}");
        employeeId = user?.empId;
      } catch (e) { /* ignore parse errors */ }
      if (employeeId) {
        try {
          // 2. Fetch the employee's details from the API.
          const response = await authFetch(`http://localhost:8080/api/employees/${employeeId}/delegation-details`);
          const { employeeName, department } = await response.json();
          
          // 3. Set the state for the delegator section, including the dropdown value.
          setDelegatorData({
            delegatorName: employeeName || "",
            delegatorId: employeeId,
            department: department || "",
          });
          setDelegatorSelectValue({ value: employeeId, label: `${employeeId} - ${employeeName}` });

        } catch (error) {
          toast.error(`Failed to auto-load your details: ${error.message}`);
        }
      }
    };
    loadInitialDelegator();
  }, []);

  // This separate useEffect hook handles syncing data to the main form state
  // and fetching notifications whenever the delegatorId changes.
  useEffect(() => {
    setDelegationData(prev => ({ ...prev, delegatorId: delegatorData.delegatorId || "" }));
    if (delegatorData.delegatorId) {
      fetchNotifications(delegatorData.delegatorId);
    }
  }, [delegatorData.delegatorId]);

  // Update unread notifications count when notifications change
  useEffect(() => {
    setUnreadNotificationsCount(notifications.length);
  }, [notifications]);

  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { when: "beforeChildren", staggerChildren: 0.1 } },
  };
  const itemVariants = { hidden: { y: 20, opacity: 0 }, visible: { y: 0, opacity: 1 } };

  const loadEmployeeOptions = async (inputValue) => {
    if (!inputValue) return [];
    try {
      const response = await authFetch(`http://localhost:8080/api/employees/search?query=${encodeURIComponent(inputValue)}`);
      const data = await response.json();
      if (!Array.isArray(data)) return [];
      return data.map(emp => ({
        value: emp.id || "",
        label: `${emp.id || "N/A"} - ${emp.name || "Unknown"}`,
      }));
    } catch (error) {
      toast.error(`Failed to search employees: ${error.message}`);
      return [{ value: "", label: "Search failed (server error)" }];
    }
  };

  const fetchNotifications = async (employeeId) => {
    try {
      const response = await authFetch(`http://localhost:8080/api/notifications?employeeId=${employeeId}`);
      if (response.ok) {
        const data = await response.json();
        setNotifications(data);
      } else {
        setNotifications([]);
        toast.error("Failed to load notifications.");
      }
    } catch (error) {
      console.error('Failed to fetch notifications:', error);
      setNotifications([]);
      toast.error(`Error fetching notifications: ${error.response?.data?.message || error.message}`);
    }
  };

  const handleDelegatorSelect = async (selectedOption) => {
    setDelegatorSelectValue(selectedOption);
    if (selectedOption && selectedOption.value) {
      try {
        const response = await authFetch(`http://localhost:8080/api/employees/${selectedOption.value}/delegation-details`);
        const { employeeName, employeeId, department } = await response.json();
        setDelegatorData({ delegatorName: employeeName || "", delegatorId: employeeId || "", department: department || "" });
        setNotifications([]);
        fetchNotifications(employeeId);
      } catch (error) {
        toast.error(`Failed to fetch delegator details: ${error.message}`);
        setDelegatorData({ delegatorName: "", delegatorId: "", department: "" });
        setNotifications([]);
        setDelegatorSelectValue(null);
      }
    } else {
      setDelegatorData({ delegatorName: "", delegatorId: "", department: "" });
      setDelegationData(prev => ({ ...prev, delegatorId: "" }));
      setNotifications([]);
      setDelegatorSelectValue(null);
    }
  };

  const handleFileSelectFromChild = (file) => {
    setPowerDelegationFile(file);
    setDelegationData(prev => ({
      ...prev,
      doctRete: file ? file.name.substring(0, 45) : ""
    }));
  };

  const handleDeleteNotification = async (notificationId) => {
    try {
      const response = await authFetch(`http://localhost:8080/api/notifications/${notificationId}`, {
        method: 'DELETE',
      });
      
      if (response.ok) {
        // Remove the notification from local state
        setNotifications(notifications.filter(notif => notif.id !== notificationId));
        toast.success("Notification deleted");
      } else {
        throw new Error(`Failed to delete notification: ${response.status}`);
      }
    } catch (error) {
      console.error('Failed to delete notification:', error);
      toast.error(`Failed to delete notification: ${error.message}`);
    }
  };

  const handleDeleteAllNotifications = async () => {
    try {
      // Delete all notifications for the current delegator
      await Promise.all(
        notifications.map(async (notif) => {
          await authFetch(`http://localhost:8080/api/notifications/${notif.id}`, {
            method: 'DELETE',
          });
        })
      );
      
      // Clear all notifications from local state
      setNotifications([]);
      toast.success("All notifications cleared");
    } catch (error) {
      console.error('Failed to delete all notifications:', error);
      toast.error(`Failed to clear notifications: ${error.message}`);
    }
  };

  const toggleNotifications = () => {
    const newShowState = !showNotifications;
    setShowNotifications(newShowState);
    
    // Clear the notification count when opening the notifications panel
    if (newShowState) {
      setUnreadNotificationsCount(0);
    }
  };

  const handleSaveDelegation = async () => {
    if (!delegationData.delegatorId || !delegationData.delegateeId || !delegationData.fromDate || !delegationData.toDate || !delegationData.requestDate) {
      toast.warn("Please fill in all required fields (Delegator, Delegatee, From Date, To Date, Request Date).");
      return;
    }

    const formData = new FormData();

    if (powerDelegationFile) {
      formData.append('file', powerDelegationFile);
    }

    const delegationDetailsPayload = {
      fromDate: delegationData.fromDate,
      toDate: delegationData.toDate,
      requesterNotice: delegationData.requesterNotice,
      status: delegationData.status || "Pending",
      delegateeId: delegationData.delegateeId,
      delegatorId: delegationData.delegatorId,
      requestDate: delegationData.requestDate,
      doctRete: delegationData.doctRete,
    };

    formData.append('delegation', new Blob([JSON.stringify(delegationDetailsPayload)], { type: 'application/json' }));

    try {
      const response = await authFetch('http://localhost:8080/api/hr-power-delegation', {
        method: 'POST',
        body: formData,
      });
      if (response.ok) {
        toast.success("Delegation saved successfully!");
        resetForm();
        if (delegationData.delegatorId) {
          fetchNotifications(delegationData.delegatorId);
        }
      } else {
        throw new Error(`Unexpected response status: ${response.status}`);
      }
    } catch (error) {
      let detailedErrorMessage = "Failed to save delegation. Please try again.";
      if (error.response) {
        if (error.response.data) {
          if (typeof error.response.data === 'string') {
            detailedErrorMessage = error.response.data;
          } else if (error.response.data.message) {
            detailedErrorMessage = error.response.data.message;
          } else if (error.response.data.error) {
            detailedErrorMessage = error.response.data.error;
          }
        }
      } else if (error.request) {
        detailedErrorMessage = "No response from server. Please check your network connection.";
      } else {
        detailedErrorMessage = `An error occurred: ${error.message}`;
      }
      toast.error(detailedErrorMessage);
    }
  };

  const resetForm = () => {
    setDelegatorData({ delegatorName: "", delegatorId: "", department: "" });
    setDelegateeData({ delegateeName: "", delegateeId: "", department: "" });
    setPowerDelegationFile(null);
    setDelegatorSelectValue(null);
    setDelegateeSelectValue(null);
    const fileInput = document.getElementById('file-upload-input');
    if (fileInput) {
      fileInput.value = "";
    }
    setDelegationData({
      fromDate: "",
      toDate: "",
      requesterNotice: "",
      status: "Pending",
      delegateeId: "",
      delegatorId: "",
      requestDate: "",
      doctRete: "",
      user: "",
    });
    setNotifications([]);
    setUnreadNotificationsCount(0);
  };

  return (
    <ErrorBoundary>
      <div className="min-h-screen p-6 font-sans relative overflow-y-auto">
        <ToastContainer position="top-right" autoClose={5000} />
        <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
          <div className="absolute inset-0 bg-gradient-to-br from-[#3c8dbc]/10 to-purple-50 opacity-30"></div>
        </div>
        <div className="max-w-7xl mx-auto relative z-10">
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="flex justify-between items-center mb-8">
            <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-[#3c8dbc] to-[#2c6da4]">Assign Delegation</h1>
            {notifications.length > 0 && (
              <div className="relative">
                <motion.button
                  onClick={toggleNotifications}
                  className="text-[#3c8dbc] hover:text-[#367fa9] relative"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  title="View Notifications"
                >
                  <FiBell size={20} />
                  {unreadNotificationsCount > 0 && (
                    <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                      {unreadNotificationsCount}
                    </span>
                  )}
                </motion.button>
                <AnimatePresence>
                  {showNotifications && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="absolute top-full right-0 mt-2 w-80 bg-white/90 backdrop-blur-lg border border-[#3c8dbc]/30 rounded-xl shadow-xl p-4 z-50"
                    >
                      <div className="flex justify-between items-center mb-2">
                        <h3 className="text-sm font-semibold text-[#3c8dbc]">Notifications</h3>
                        <button
                          onClick={() => setShowNotifications(false)}
                          className="text-gray-500 hover:text-gray-700"
                        >
                          <FiX size={16} />
                        </button>
                      </div>
                      <ul className="space-y-2 max-h-60 overflow-y-auto">
                        {notifications.map((notif) => (
                          <li 
                            key={notif.id} 
                            className={`text-sm p-2 rounded flex justify-between items-center ${
                              notif.message.toLowerCase().includes('terminated') 
                                ? 'bg-red-100 text-red-800' 
                                : notif.message.toLowerCase().includes('approved') 
                                ? 'bg-green-100 text-green-800' 
                                : notif.message.toLowerCase().includes('rescheduled') 
                                ? 'bg-yellow-100 text-yellow-800'
                                : 'bg-gray-100 text-gray-800'
                            }`}
                          >
                            <span>{notif.message}</span>
                            <button
                              onClick={() => handleDeleteNotification(notif.id)}
                              className="text-gray-500 hover:text-red-500 ml-2"
                              title="Delete notification"
                            >
                              <FiTrash2 size={14} />
                            </button>
                          </li>
                        ))}
                      </ul>
                      {notifications.length > 0 && (
                        <div className="mt-2 pt-2 border-t border-gray-200">
                          <button
                            onClick={handleDeleteAllNotifications}
                            className="text-xs text-red-500 hover:text-red-700"
                          >
                            Clear All
                          </button>
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}
          </motion.div>

          <motion.div initial="hidden" animate="visible" variants={containerVariants} className="bg-white/80 backdrop-blur-lg rounded-xl border border-[#3c8dbc]/30 shadow-xl overflow-hidden p-6 mb-6 min-h-[300px]">
            <motion.div variants={itemVariants} className="mb-6 ml-14">
              <label className="block text-sm font-medium text-gray-700 mb-1">Search (By Delegator ID):</label>
              <AsyncSelect
                instanceId={delegatorSelectId}
                className="w-3/4"
                cacheOptions
                defaultOptions={[{ value: "", label: "Start typing to search..." }]}
                loadOptions={loadEmployeeOptions}
                onChange={handleDelegatorSelect}
                value={delegatorSelectValue}
                placeholder="Search by ID or Name"
                isClearable
                isDisabled={true}
                styles={{
                  control: (provided) => ({ ...provided, borderColor: '#d1d5db', borderRadius: '0.375rem', padding: '0.1rem', '&:hover': { borderColor: '#3c8dbc' }, boxShadow: 'none' }),
                  menu: (provided) => ({ ...provided, zIndex: 9999 }),
                  option: (provided, state) => ({ ...provided, backgroundColor: state.isSelected ? '#3c8dbc' : state.isFocused ? '#e6f0fa' : 'white', color: state.isSelected ? 'white' : '#374151' }),
                }}
              />
            </motion.div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4 ml-14">
                <motion.div variants={itemVariants}>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Delegator Name:</label>
                  <input type="text" value={delegatorData.delegatorName} className="w-3/4 p-2 border border-gray-300 rounded-md bg-gray-100 text-gray-600 cursor-not-allowed" readOnly />
                </motion.div>
                <motion.div variants={itemVariants}>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Delegator ID:</label>
                  <input type="text" value={delegatorData.delegatorId} className="w-3/4 p-2 border border-gray-300 rounded-md bg-gray-100 text-gray-600 cursor-not-allowed" readOnly />
                </motion.div>
              </div>
              <div className="space-y-4 ml-14">
                <motion.div variants={itemVariants}>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Department:</label>
                  <input type="text" value={delegatorData.department} className="w-3/4 p-2 border border-gray-300 rounded-md bg-gray-100 text-gray-600 cursor-not-allowed" readOnly />
                </motion.div>
                <motion.div variants={itemVariants}>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Position:</label>
                  <input type="text" value={delegatorData.department} className="w-3/4 p-2 border border-gray-300 rounded-md bg-gray-100 text-gray-600 cursor-not-allowed" readOnly />
                </motion.div>
              </div>
            </div>
          </motion.div>

          <HomeTwo
            delegatorName={delegatorData.delegatorName}
            delegateeData={delegateeData}
            setDelegateeData={setDelegateeData}
            delegationData={delegationData}
            setDelegationData={setDelegationData}
            loadEmployeeOptions={loadEmployeeOptions}
            delegateeSelectValue={delegateeSelectValue}
            setDelegateeSelectValue={setDelegateeSelectValue}
            instanceId={delegateeSelectId}
          />

          <HomeThree onFileSelect={handleFileSelectFromChild} selectedFile={powerDelegationFile} />

          <motion.div
            initial="hidden"
            animate="visible"
            variants={containerVariants}
            className="bg-white/80 backdrop-blur-lg rounded-xl border border-[#3c8dbc]/30 shadow-xl overflow-hidden p-6 mb-6"
          >
            <div className="flex justify-center">
              <button
                className="bg-gradient-to-r from-[#3c8dbc] to-[#2c6da4] text-white font-semibold py-2 px-6 rounded-lg flex items-center space-x-2 hover:opacity-90 transition-colors duration-200"
                onClick={handleSaveDelegation}
              >
                <span>Save Delegation</span>
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    </ErrorBoundary>
  );
}