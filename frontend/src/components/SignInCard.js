import * as React from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import MuiCard from "@mui/material/Card";
import Checkbox from "@mui/material/Checkbox";
import Divider from "@mui/material/Divider";
import FormLabel from "@mui/material/FormLabel";
import FormControl from "@mui/material/FormControl";
import FormControlLabel from "@mui/material/FormControlLabel";
import Link from "@mui/material/Link";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { styled } from "@mui/material/styles";
// import ForgotPassword from './ForgotPassword';
import { GoogleIcon, FacebookIcon, SitemarkIcon } from "./CustomIcons";
import { AuthContext } from "../contexts/AuthContext";
import Snackbar from "@mui/material/Snackbar";

const Card = styled(MuiCard)(({ theme }) => ({
  display: "flex",
  flexDirection: "column",
  alignSelf: "center",
  width: "100%",
  padding: theme.spacing(4),
  gap: theme.spacing(2),
  boxShadow:
    "hsla(220, 30%, 5%, 0.05) 0px 5px 15px 0px, hsla(220, 25%, 10%, 0.05) 0px 15px 35px -5px",
  [theme.breakpoints.up("sm")]: {
    width: "450px",
  },
  ...theme.applyStyles("dark", {
    boxShadow:
      "hsla(220, 30%, 5%, 0.5) 0px 5px 15px 0px, hsla(220, 25%, 10%, 0.08) 0px 15px 35px -5px",
  }),
}));

export default function SignInCard() {
  const [emailError, setEmailError] = React.useState(false);
  const [emailErrorMessage, setEmailErrorMessage] = React.useState("");
  const [passwordError, setPasswordError] = React.useState(false);
  const [passwordErrorMessage, setPasswordErrorMessage] = React.useState("");
  const [open, setOpen] = React.useState(false);
  const [username, setUsername] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [name, setName] = React.useState("");
  const [error, setError] = React.useState();
  const [messages, setMessages] = React.useState();
  const [formState, setFormState] = React.useState(0);

  const { handleLogin, handleRegister } = React.useContext(AuthContext);

  let handleAuth = async (e) => {
    try {
      e.preventDefault(); // <--- This stops the refresh/rerender [2, 3]

      if (formState == 0) {
        let result = await handleLogin(username, password);
        setMessages("Login Successful");
        setOpen(true);
      }

      if (formState == 1) {
        let result = await handleRegister(name, username, password);
        console.log(result);
        setUsername("");
        setMessages(result);
        setOpen(true);
        setError("");
        setFormState(0);
        setPassword("");
      }
    } catch (e) {
      setError(e.response?.data?.message || "Something went wrong");
    }
  };
  const handleClickOpen = () => {
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
  };

  //   const handleSubmit = (event) => {
  //     if (emailError || passwordError) {
  //       event.preventDefault();
  //       return;
  //     }
  //     const data = new FormData(event.currentTarget);
  //     console.log({
  //       email: data.get('email'),
  //       password: data.get('password'),
  //     });
  //   };

  const validateInputs = () => {
    const password = document.getElementById("password");

    let isValid = true;

    if (!password.value || password.value.length < 6) {
      setPasswordError(true);
      setPasswordErrorMessage("Password must be at least 6 characters long.");
      isValid = false;
    } else {
      setPasswordError(false);
      setPasswordErrorMessage("");
    }

    return isValid;
  };

  return (
    <Card variant="outlined">
      <Box sx={{ display: { xs: "flex", md: "none" } }}>
        <SitemarkIcon />
      </Box>
      {/* <Typography
        component="h1"
        variant="h4"
        sx={{ width: '100%', fontSize: 'clamp(2rem, 10vw, 2.15rem)' }}
      >
        Sign in
      </Typography> */}
      <Box
        component="form"
        // onSubmit={handleSubmit}
        noValidate
        sx={{ display: "flex", flexDirection: "column", width: "100%", gap: 2 }}
      >
        <div>
          <Button
            variant={formState == 0 ? "contained" : ""}
            onClick={() => setFormState(0)}
          >
            Sign In
          </Button>
          <Button
            variant={formState == 1 ? "contained" : ""}
            onClick={() => setFormState(1)}
          >
            Sign Up
          </Button>
        </div>
        {formState == 1 ? (
          <FormControl>
            <FormLabel htmlFor="fullname">Full Name</FormLabel>
            <TextField
              error={emailError}
              helperText={emailErrorMessage}
              id="fullname"
              type="text"
              name="fullname"
              placeholder="your full name"
              autoFocus
              required
              value={name}
              fullWidth
              variant="outlined"
              onChange={(e) => setName(e.target.value)}
              color={emailError ? "error" : "primary"}
            />
          </FormControl>
        ) : (
          <></>
        )}
        <FormControl></FormControl>
        <FormControl>
          <FormLabel htmlFor="username">Username</FormLabel>
          <TextField
            error={emailError}
            helperText={emailErrorMessage}
            id="username"
            type="text"
            name="username"
            placeholder="your username"
            autoFocus
            value={username}
            required
            fullWidth
            onChange={(e) => setUsername(e.target.value)}
            variant="outlined"
            color={emailError ? "error" : "primary"}
          />
        </FormControl>
        <FormControl>
          <Box sx={{ display: "flex", justifyContent: "space-between" }}>
            <FormLabel htmlFor="password">Password</FormLabel>
            {/* <Link
              component="button"
              type="button"
              onClick={handleClickOpen}
              variant="body2"
              sx={{ alignSelf: 'baseline' }}
            >
              Forgot your password?
            </Link> */}
          </Box>
          <TextField
            error={passwordError}
            helperText={passwordErrorMessage}
            name="password"
            placeholder="password"
            type="password"
            id="password"
            autoFocus
            value={password}
            required
            fullWidth
            onChange={(e) => setPassword(e.target.value)}
            variant="outlined"
            color={passwordError ? "error" : "primary"}
          />
        </FormControl>
        {/* <FormControlLabel
          control={<Checkbox value="remember" color="primary" />}
          label="Remember me"
        /> */}
        <p style={{ color: "red" }}>{error}</p>
        {/* <ForgotPassword open={open} handleClose={handleClose} /> */}
        <Button
          type="submit"
          fullWidth
          variant="contained"
          onClick={handleAuth}
        >
          {formState == 0 ? "Sign In" : "Sign Up"}
        </Button>
      </Box>
      {/* <Divider>or</Divider> */}
      {/* <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <Button
          fullWidth
          variant="outlined"
          onClick={() => alert('Sign in with Google')}
          startIcon={<GoogleIcon />}
        >
          Sign in with Google
        </Button>
        <Button
          fullWidth
          variant="outlined"
          onClick={() => alert('Sign in with Facebook')}
          startIcon={<FacebookIcon />}
        >
          Sign in with Facebook
        </Button>
      </Box> */}
      <Snackbar open={open} autoHideDuration={4000} message={messages} />
    </Card>
  );
}
