import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import { BrowserRouter as Router, Routes, Route, useOutletContext } from "react-router-dom";

import Layout from "./component/Layout";
import Home from "./component/Home";
import Blog from "./component/blog";
import SignupForm from './component/SignupForm';
import LoginForm from './component/LoginForm';
import ConfirmAccount from './component/ConfirmAccount';
import ProfilePage from './component/ProfilePage';
import PostDetail from './component/PostDetail';
import { LoaderProvider } from "./component/LoaderContext";
function BlogWithRef() {
  const { blogRef } = useOutletContext(); // get ref from Layout
  return <Blog ref={blogRef} />;
}
function App() {
  return (
  <LoaderProvider>
    <Router>
      <Routes>
        {/* Wrap all pages inside Layout */}
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/blog" element={<BlogWithRef />} />
          <Route path="/post/:id" element={<PostDetail />} />
          <Route path="/signup" element={<SignupForm />} />
          <Route path="/login" element={<LoginForm />} />
          <Route path='/profile/:id' element={<ProfilePage />} />

          <Route path="/confirm" element={<ConfirmAccount />} />
        </Route>
      </Routes>
    </Router>
    </LoaderProvider>
  
  );
}

export default App;
