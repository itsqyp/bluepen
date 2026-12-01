import React from "react";

function CreateAccount() {
  return (
    <div>
      <h1>Create Account</h1>
      <p>Sign up to get started</p>

      <form>
        <div>
          <label>Name</label>
          <input type="text" placeholder="Enter your name" />
        </div>

        <div>
          <label>Email</label>
          <input type="email" placeholder="Enter your email" />
        </div>

        <div>
          <label>Password</label>
          <input type="password" placeholder="Enter your password" />
        </div>

        <button type="submit">Create Account</button>
      </form>
    </div>
  );
}

export default CreateAccount;