import React, { useState } from "react";
import axios, { HttpStatusCode } from "axios";
import { useNavigate } from "react-router-dom";
import httpStatus from "http-status";
import server from "../environment";
export const AuthContext = React.createContext({});

const client = axios.create({
  baseURL: server + "/api/v1/users",
});

export const AuthProvider = ({ children }) => {
  const authContext = React.useContext(AuthContext);
  const [userData, setUserData] = useState(authContext);

  const router = useNavigate();

  const handleRegister = async (name, username, password) => {
    try {
      const request = await client.post("/register", {
        name,
        username,
        password,
      });
      if (request.status === httpStatus.CREATED) {
        return request.data.message;
      }
    } catch (e) {
      throw e;
    }
  };

  const handleLogin = async (username, password) => {
    try {
      let request = await client.post("/login", {
        username,
        password,
      });

      if (request.status === httpStatus.OK) {
        localStorage.setItem("token", request.data.token);
        router("/home");
      }
    } catch (e) {
      throw e;
    }
  };

  const getHistoryOfUser = async () => {
    try {
      const token = localStorage.getItem("token");
      const request = await client.get("/get_all_activities", {
        params: { token },
      });
      return request.data;
    } catch (e) {
        throw e;
    }
  };

  const addToUserHistory = async (meeting_code) => {
    try {
      const token = localStorage.getItem("token");
      const request = await client.post("/add_to_activity", {
        token,
        meeting_code
      });
      return request;
    } catch (error) {
        throw error;
    }
}

  const data = {
    userData,
    setUserData,
    handleRegister,
    handleLogin,
    addToUserHistory,
    getHistoryOfUser
  };
  return <AuthContext.Provider value={data}>{children}</AuthContext.Provider>;
};
