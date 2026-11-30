import {
  HiOutlineOfficeBuilding,
  HiOutlineTag,
  HiOutlineStar,
  HiOutlineClock,
} from 'react-icons/hi';

const stats = [
  { label: 'Total Businesses',  value: '—', icon: HiOutlineOfficeBuilding, color: 'bg-blue-500' },
  { label: 'Total Categories',  value: '—', icon: HiOutlineTag,            color: 'bg-emerald-500' },
  { label: 'Featured',          value: '—', icon: HiOutlineStar,           color: 'bg-amber-500' },
  { label: 'Recent Activity',   value: '—', icon: HiOutlineClock,          color: 'bg-purple-500' },
];

const Dashboard = () => {
  return (
    <div>
      <h2 className="mb-6 text-2xl font-bold text-gray-800">Dashboard</h2>

      {/* Stat cards */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map(({ label, value, icon: Icon, color }) => (
          <div
            key={label}
            className="flex items-center gap-4 rounded-xl bg-white p-5 shadow-sm ring-1 ring-gray-100"
          >
            <div className={`flex h-12 w-12 items-center justify-center rounded-lg text-white ${color}`}>
              <Icon className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm text-gray-500">{label}</p>
              <p className="text-2xl font-bold text-gray-800">{value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Recent activity placeholder */}
      <div className="mt-8 rounded-xl bg-white p-6 shadow-sm ring-1 ring-gray-100">
        <h3 className="mb-4 text-lg font-semibold text-gray-700">Recent Business Activity</h3>
        <p className="text-sm text-gray-400">
          Activity data will appear here once the backend is connected in Phase 2.
        </p>
      </div>
    </div>
  );
};

export default Dashboard;
