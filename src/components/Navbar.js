/* <Navbar /> 
export default function Navbar() {
  const token = localStorage.getItem("token");

  return (
    <div>
      <a href="/">Home</a>

      {!token && (
        <>
          <a href="/login">Login</a>
          <a href="/register">Register</a>
        </>
      )}

      {token && <button onClick={()=>{
        localStorage.clear();
        window.location.href="/";
      }}>Logout</button>}
    </div>
  );
}
  */