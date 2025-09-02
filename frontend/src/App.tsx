import React, { useState } from 'react';
import UserList from './UserList';
import UserForm from './UserForm';

// Define the User type and export it for reuse
export interface User {
  id: string;
  name: string;
  email: string;
}

const App: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);

  const handleUserCreated = (newUser: User) => {
    setUsers(prevUsers => [...prevUsers, newUser]);
  };

  return (
    <div className="App">
      <UserForm onUserCreated={handleUserCreated} />
      <UserList />
    </div>
  );
};

export default App;



// import React from 'react';
// import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
// import HomePage from './pages/HomePage';
// import Page2 from './pages/Page2';
// import Navigation from './components/Navigation';

// function App() {
//   return (
//     <Router>
//       <div className="App">
//         <Navigation />
//         <main>
//           <Routes>
//             <Route path="/HomePage" element={<HomePage />} />
//             <Route path="/Page2" element={<Page2 />} />
//             <Route path="*" element={<HomePage />} />
//           </Routes>
//         </main>
//       </div>
//     </Router>
//   );
// }

// export default App;
