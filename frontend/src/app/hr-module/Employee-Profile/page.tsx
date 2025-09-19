"use client";
import EmployeeProfile from "../Employee-Profile/components/profile";
import { authFetch } from "@/utils/authFetch";
import { useState, useEffect } from "react";
import Swal from "sweetalert2";
import { motion } from "framer-motion";
import LanguageSkillsTable from "./components/LanguageSkillsTable";
import EmployeeForm from "../Employee-Profile/components/EmployeeForm";
import FamilyTable from "./components/FamilyMembers";
import AddressTab from "../Employee-Profile/components/Address";
import TrainingTab from "../Employee-Profile/components/Training";
import CostSharingTab from "../Employee-Profile/components/CostSharing";
import EditExperienceTab from "../Employee-Profile/components/EditExperience";
import Education from "../Employee-Profile/components/Education";
import Experience from "../Employee-Profile/components/Experience";
import Promotion from "../Employee-Profile/components/Promotion";
import Upload from "../Employee-Profile/components/Upload";

// Import the correct Employee type
import { Employee, EmployeeWithRelations } from "./types/employee";

import {
  FiUserPlus,
  FiRefreshCw,
  FiPrinter,
  FiEdit,
  FiMapPin,
  FiBook,
  FiUsers,
  FiActivity,
  FiGlobe,
  FiTrendingUp,
  FiUpload,
  FiDollarSign,
  FiUser,
  FiFileText,
  FiBriefcase,
} from "react-icons/fi";

type PositionDetail = {
  id: number;
  name: string;
  salary?: string | number;
};

type Department = {
  deptId: number;
  depName: string;
  parentDeptId?: number;
};

type NationalityDetail = {
  nationalityId: number;
  nationalityDescription?: string;
  nationalityName: string;
};

// Maps backend HrEmployee to frontend Employee
const mapHrEmployeeToEmployee = (hrEmployee: any): Employee => ({
  id: hrEmployee.id || 0, // Added missing id property
  empId: hrEmployee.empId || "",
  firstName: hrEmployee.firstName || "",
  middleName: hrEmployee.middleName,
  lastName: hrEmployee.lastName || "",
  efirstName: hrEmployee.efirstName,
  emiddleName: hrEmployee.emiddleName,
  elastName: hrEmployee.elastName,
  sex: hrEmployee.sex || hrEmployee.gender || "Unknown",
  gender: hrEmployee.gender || hrEmployee.sex || "Unknown", // Added missing gender property
  dateOfBirth: hrEmployee.dateOfBirth || hrEmployee.birthDate || "",
  birthDate: hrEmployee.birthDate || hrEmployee.dateOfBirth,
  status: hrEmployee.status || hrEmployee.empStatus || hrEmployee.positionStatus || null, // Added missing status property
  maritalStatus: hrEmployee.maritalStatus,
  hireDate: hrEmployee.hireDate,
  hiredDate: hrEmployee.hiredDate,
  photo: hrEmployee.photo,
  salary: hrEmployee.salary,
  positionStatus: hrEmployee.positionStatus,
  department: hrEmployee.department,
  deptJobCode: hrEmployee.deptJobCode,
  empStatus: hrEmployee.empStatus,
  retirementNo: hrEmployee.retirementNo,
  tinNumer: hrEmployee.tinNumer,
  pensionNumber: hrEmployee.pensionNumber,
  labourUnion: hrEmployee.labourUnion,
  contractEnd: hrEmployee.contractEnd,
  fileName: hrEmployee.fileName,
  disciplinePenality: hrEmployee.disciplinePenality,
  endOfContract: hrEmployee.endOfContract,
  terminationDate: hrEmployee.terminationDate,
  reActiveDescription: hrEmployee.reActiveDescription,
  reActiveDate: hrEmployee.reActiveDate,
  omnissionStatus: hrEmployee.omnissionStatus,
  driverType: hrEmployee.driverType,
  tess: hrEmployee.tess,
  dedactionDescriptive: hrEmployee.dedactionDescriptive,
  fullNameEngWord: hrEmployee.fullNameEngWord,
  permanentDate: hrEmployee.permanentDate,
  epid: hrEmployee.epid,
  
  // Map nested objects for EmployeeWithRelations
  ...(hrEmployee.nationality && {
    nationality: typeof hrEmployee.nationality === 'object' ? {
      nationalityId: hrEmployee.nationality.nationalityId,
      nationalityName: hrEmployee.nationality.nationalityName,
      nationalityDescription: hrEmployee.nationality.nationalityDescription
    } : undefined
  }),
  
  ...(hrEmployee.religion && {
    religion: typeof hrEmployee.religion === 'object' ? {
      id: hrEmployee.religion.id,
      name: hrEmployee.religion.name,
      description: hrEmployee.religion.description
    } : undefined
  }),
  
  ...(hrEmployee.nation && {
    nation: typeof hrEmployee.nation === 'object' ? {
      nationCode: hrEmployee.nation.nationCode,
      name: hrEmployee.nation.name,
      description: hrEmployee.nation.description,
      nationalityId: hrEmployee.nation.nationalityId
    } : undefined
  }),
  
  ...(hrEmployee.recruitmentType && {
    recruitmentType: typeof hrEmployee.recruitmentType === 'object' ? {
      recruitmentId: hrEmployee.recruitmentType.recruitmentId,
      recruitmentType: hrEmployee.recruitmentType.recruitmentType,
      description: hrEmployee.recruitmentType.description
    } : hrEmployee.recruitmentType
  }),
  
  ...(hrEmployee.jobType && {
    jobType: typeof hrEmployee.jobType === 'object' ? {
      id: hrEmployee.jobType.id,
      jobTitle: hrEmployee.jobType.jobTitle,
      status: hrEmployee.jobType.status,
      code: hrEmployee.jobType.code,
      jobTitleInAmharic: hrEmployee.jobType.jobTitleInAmharic,
      description: hrEmployee.jobType.description
    } : undefined
  }),
  
  ...(hrEmployee.position && {
    position: typeof hrEmployee.position === 'object' ? {
      id: hrEmployee.position.id,
      name: hrEmployee.position.name,
      salary: hrEmployee.position.salary
    } : undefined
  }),
  
  ...(hrEmployee.branch && {
    branch: typeof hrEmployee.branch === 'object' ? {
      id: hrEmployee.branch.id,
      branchName: hrEmployee.branch.branchName,
      percentage: hrEmployee.branch.percentage
    } : undefined
  }),
  
  ...(hrEmployee.jobFamily && {
    jobFamily: typeof hrEmployee.jobFamily === 'object' ? {
      id: hrEmployee.jobFamily.id,
      familyCode: hrEmployee.jobFamily.familyCode,
      status: hrEmployee.jobFamily.status,
      familyName: hrEmployee.jobFamily.familyName
    } : undefined
  }),
  
  ...(hrEmployee.icf && {
    icf: typeof hrEmployee.icf === 'object' ? {
      id: hrEmployee.icf.id,
      icf: hrEmployee.icf.icf,
      description: hrEmployee.icf.description
    } : hrEmployee.icf
  }),
  
  ...(hrEmployee.jobResponsibility && {
    jobResponsibility: typeof hrEmployee.jobResponsibility === 'object' ? {
      id: hrEmployee.jobResponsibility.id,
      responsibility: hrEmployee.jobResponsibility.responsibility,
      description: hrEmployee.jobResponsibility.description
    } : undefined
  }),
  
  ...(hrEmployee.title && {
    title: typeof hrEmployee.title === 'object' ? {
      id: hrEmployee.title.id,
      name: hrEmployee.title.name
    } : undefined
  }),
  
  ...(hrEmployee.employmentType && {
    employmentType: typeof hrEmployee.employmentType === 'object' ? {
      id: hrEmployee.employmentType.id,
      type: hrEmployee.employmentType.type
    } : undefined
  })
});

const fetchEmployeeDetails = async (empId: string): Promise<Employee | null> => {
  try {
    const response = await authFetch(
      `http://localhost:8080/api/employees/${empId}/with-relations`
    );
    if (!response.ok) {
      console.error(`Failed to fetch details for employee ${empId}`);
      return null;
    }
    const data = await response.json();
    return mapHrEmployeeToEmployee(data);
  } catch (error) {
    console.error(`Error fetching details for employee ${empId}:`, error);
    return null;
  }
};

const mockEmployees: Employee[] = [
  {
    id: 20005835, // Added id
    empId: "20005835",
    firstName: "John",
    lastName: "Doe",
    sex: "Male",
    gender: "Male", // Added gender
    dateOfBirth: "1985-05-15",
    status: "Active", // Added status
    salary: "50000",
    positionStatus: "Active",
    department: "Engineering"
  } as Employee,
];

export default function EmployeeProfilePage() {
  const [activeTab, setActiveTab] = useState("profile");
  const [isEditMode, setIsEditMode] = useState(false);
  const [currentEmployee, setCurrentEmployee] = useState<Employee | null>(null);
  const [employees, setEmployees] = useState<Employee[]>(mockEmployees);
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null);

  const tabs = [
    { id: "profile", name: "Profile", icon: <FiUser /> },
    { id: "new", name: "New", icon: <FiUserPlus /> },
    { id: "address", name: "Address", icon: <FiMapPin /> },
    { id: "education", name: "Education", icon: <FiBook /> },
    { id: "family", name: "Family", icon: <FiUsers /> },
    { id: "training", name: "Training", icon: <FiActivity /> },
    { id: "experience", name: "Ext Experience", icon: <FiGlobe /> },
    { id: "language", name: "Language", icon: <FiGlobe /> },
    { id: "cost-sharing", name: "Cost Sharing", icon: <FiDollarSign /> },
    { id: "promotion", name: "Promotion History", icon: <FiTrendingUp /> },
    { id: "edit", name: "Edit Experience", icon: <FiEdit /> },
    { id: "print", name: "Print Experience", icon: <FiPrinter /> },
    { id: "upload", name: "Upload", icon: <FiUpload /> },
    { id: "job-description", name: "Job Description", icon: <FiFileText /> },
    {
      id: "position-description",
      name: "Position Description",
      icon: <FiBriefcase />,
    },
  ];

  // Role helpers
  const getUserRole = () => {
    try {
      const stored = localStorage.getItem("user");
      if (stored) return JSON.parse(stored).role;
    } catch (e) {
      // ignore
    }
    return null;
  };

  const generalAllowed = ["HR", "ADMIN", "EMPLOYEE", "DEPARTMENT","SUPER_ADMIN"];
  const newAllowed = ["HR", "ADMIN"];
  const editAllowed = ["HR", "ADMIN"];

  useEffect(() => {
    const fetchInitialData = async () => {
      const role = getUserRole();
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      const empId = user?.empId;

      try {
        if (
          (
            role === "EMPLOYEE" ||
            role === "ADMIN" ||
            role === "HR" ||
            role === "SUPER_ADMIN"
          ) &&
          empId
        ) {
          // Fetch the logged-in user's own data first for all roles
          const detailedEmployee = await fetchEmployeeDetails(empId);
          if (detailedEmployee) {
            setCurrentEmployee(detailedEmployee);
            setEmployees([detailedEmployee]);
          }
        } else {
          console.warn("No valid role or employee ID found for data fetching.");
        }
      } catch (error) {
        console.error("Error fetching employees:", error);
      }
    };

    fetchInitialData();
  }, []);

  useEffect(() => {
    if (employees.length > 0 && !currentEmployee) {
      setCurrentEmployee(employees[0]);
    }
  }, [employees, currentEmployee]);

  const handleNewEmployee = () => {
    const role = getUserRole();
    if (role && newAllowed.includes(role)) {
      setIsEditMode(false);
      setCurrentEmployee(null);
      setActiveTab("new");
    } else {
      Swal.fire({
        icon: "warning",
        title: "Access Denied",
        text: "You do not have permission to access this module.",
        confirmButtonColor: "#3c8dbc",
      });
    }
  };

  const handleEditEmployee = () => {
    const role = getUserRole();
    if (role && editAllowed.includes(role)) {
      setIsEditMode(true);
      setActiveTab("new");
    } else {
      Swal.fire({
        icon: "warning",
        title: "Access Denied",
        text: "You do not have permission to access this module.",
        confirmButtonColor: "#3c8dbc",
      });
    }
  };

  const handleRefresh = async () => {
    const role = getUserRole();
    if (!(role && generalAllowed.includes(role))) {
      Swal.fire({
        icon: "warning",
        title: "Access Denied",
        text: "You do not have permission to access this module.",
        confirmButtonColor: "#3c8dbc",
      });
      return;
    }
    try {
      const response = await authFetch(
        "http://localhost:8080/api/employees/with-relations"
      );
      if (!response.ok)
        throw new Error(`Failed to fetch employees: ${response.statusText}`);
      const data = await response.json();
      const mappedEmployees = data.map(mapHrEmployeeToEmployee);
      setEmployees(mappedEmployees);
      setLastRefresh(new Date());
      alert("Employee data refreshed successfully!");
    } catch (error) {
      console.error("Error refreshing data:", error);
      alert("Failed to refresh employee data");
    }
  };

  const handleFormSubmit = async (formData: any) => {
    try {
      console.log("Submitted form data:", formData);
      if (isEditMode && currentEmployee) {
        const updatedFormData = {
          ...formData,
          photo: formData.photo || currentEmployee.photo,
        };

        const response = await authFetch(
          `http://localhost:8080/api/employees/${formData.empId}`,
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(updatedFormData),
          }
        );

        if (!response.ok) {
          const errorBody = await response.text();
          throw new Error(
            `Failed to update employee: ${response.statusText}, ${errorBody}`
          );
        }

        const updatedResponse = await authFetch(
          `http://localhost:8080/api/employees/${formData.empId}/with-relations`
        );

        if (!updatedResponse.ok) {
          throw new Error(
            `Failed to fetch updated employee details: ${updatedResponse.statusText}`
          );
        }
        const updatedEmployeeData = await updatedResponse.json();
        const updatedEmployee = mapHrEmployeeToEmployee(updatedEmployeeData);

        setEmployees(employees.map(emp => emp.empId === updatedEmployee.empId ? updatedEmployee : emp));
        setCurrentEmployee(updatedEmployee);
        alert("Employee updated successfully!");
      } else {
        const response = await authFetch(
          "http://localhost:8080/api/employees",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(formData),
          }
        );

        if (!response.ok) {
          const errorBody = await response.text();
          console.error(
            "Failed to create employee. Server response:",
            response.status,
            errorBody
          );
          throw new Error(
            `Failed to create employee. Status: ${response.status}, Message: ${errorBody}`
          );
        }

        const newEmployee = mapHrEmployeeToEmployee(await response.json());
        setEmployees((prev) => [...prev, newEmployee]);
        setCurrentEmployee(newEmployee);
        alert("Employee created successfully!");
      }
      setActiveTab("profile");
    } catch (error) {
      console.error("Error handling form submission:", error);
      alert("Error processing employee. Please try again.");
    }
  };

  return (
    <div className="p-4 bg-gray-50 min-h-screen">
      <div className="mb-6">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="flex flex-col"
        >
          <div className="flex justify-end items-center mb-2">
            {lastRefresh && (
              <div className="text-xs text-gray-500 mr-2">
                Last refreshed: {lastRefresh.toLocaleTimeString()}
              </div>
            )}
            <button
              onClick={handleRefresh}
              className="px-3 py-1.5 bg-gray-500 text-white rounded-lg flex items-center gap-1 text-sm hover:bg-gray-600 transition-all shadow hover:shadow-md"
            >
              <FiRefreshCw size={14} />
              Refresh
            </button>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.3 }}
            className="flex overflow-x-auto border-b border-gray-200 pb-1 scrollbar-hide"
          >
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => {
                  if (tab.id === "new") {
                    handleNewEmployee();
                    return;
                  }
                  const role = getUserRole();
                  if (role && generalAllowed.includes(role)) {
                    setActiveTab(tab.id);
                  } else {
                    Swal.fire({
                      icon: "warning",
                      title: "Access Denied",
                      text: "You do not have permission to access this module.",
                      confirmButtonColor: "#3c8dbc",
                    });
                  }
                }}
                className={`px-4 py-2 flex items-center gap-2 text-sm font-medium whitespace-nowrap border-b-2 transition-all ${
                  activeTab === tab.id
                    ? "border-blue-500 text-blue-600 bg-blue-50"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 hover:bg-gray-50"
                }`}
              >
                <span className="text-base">{tab.icon}</span>
                {tab.name}
              </button>
            ))}
          </motion.div>
        </motion.div>

        {activeTab === "profile" && currentEmployee && (
          <EmployeeProfile
            employee={currentEmployee}
            onEdit={handleEditEmployee}
            employee={employees}
            onEmployeeSelect={(employee) => setCurrentEmployee(employee)}
          />
        )}

        {activeTab === "language" && currentEmployee && (
          <div className="mt-4">
            <LanguageSkillsTable empId={currentEmployee.empId} />
          </div>
        )}

        {activeTab === "family" && currentEmployee && (
          <div className="mt-4">
            <FamilyTable empId={currentEmployee.empId} />
          </div>
        )}
        {activeTab === "address" && currentEmployee && (
          <div className="mt-10">
            <AddressTab empId={currentEmployee.empId} />
          </div>
        )}

        {activeTab === "training" && currentEmployee && (
          <div className="mt-10">
            <TrainingTab empId={currentEmployee.empId} />
          </div>
        )}
        {activeTab === "cost-sharing" && currentEmployee && (
          <div className="mt-10">
            <CostSharingTab empId={currentEmployee.empId} />
          </div>
        )}
        {activeTab === "edit" && currentEmployee && (
          <div className="mt-10">
            <EditExperienceTab empId={currentEmployee.empId} />
          </div>
        )}
        {activeTab === "education" && currentEmployee && (
          <div className="mt-10">
            <Education empId={currentEmployee.empId} />
          </div>
        )}
        {activeTab === "experience" && currentEmployee && (
          <div className="mt-10">
            <Experience empId={currentEmployee.empId} />
          </div>
        )}
        {activeTab === "promotion" && currentEmployee && (
          <div className="mt-10">
            <Promotion empId={currentEmployee.empId} />
          </div>
        )}
        {activeTab === "upload" && currentEmployee && (
          <div className="mt-10">
            <Upload empId={currentEmployee.empId} />
          </div>
        )}

        {activeTab === "new" && (
          <div className="bg-white rounded-lg shadow-md p-4 mt-3">
            <EmployeeForm
              employeeData={currentEmployee}
              isEditMode={isEditMode}
              onSubmit={handleFormSubmit}
              onCancel={() => setActiveTab("profile")}
            />
          </div>
        )}

        {activeTab !== "profile" &&
          activeTab !== "language" &&
          activeTab !== "family" &&
          activeTab !== "new" &&
          activeTab !== "address" &&
          activeTab !== "training" &&
          activeTab !== "cost-sharing" &&
          activeTab !== "edit" &&
          activeTab !== "print" &&
          activeTab !== "education" &&
          activeTab !== "experience" &&
          activeTab !== "promotion" &&
          activeTab !== "upload" && (
            <div className="flex items-center justify-center h-64 text-gray-500">
              <p>
                {tabs.find((t) => t.id === activeTab)?.name} content will appear
                here
              </p>
            </div>
          )}
      </div>
    </div>
  );
}