import {
	createUserWithEmailAndPassword,
	GithubAuthProvider,
	GoogleAuthProvider,
	getAuth,
	signInWithEmailAndPassword,
	signInWithPopup,
	signOut,
} from "firebase/auth";
import { useState } from "react";
import app from "../../firebase/firebase.init";

const getErrorMessage = (code) => {
	switch (code) {
		case "auth/email-already-in-use":
			return "This email is already registered. Try logging in.";
		case "auth/weak-password":
			return "Password is too short. Use at least 6 characters.";
		case "auth/invalid-credential":
		case "auth/wrong-password":
			return "Wrong email or password.";
		case "auth/invalid-email":
			return "That email address is not valid.";
		default:
			return "Something went wrong. Please try again.";
	}
};

const Login = () => {
	const [user, setUser] = useState();
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [errorMessage, setErrorMessage] = useState("");

	const auth = getAuth(app);
	const googleProvider = new GoogleAuthProvider();
	const githubProvider = new GithubAuthProvider();

	const handleGoogleSignIn = async () => {
		try {
			const result = await signInWithPopup(auth, googleProvider);
			const loggedInUser = result.user;
			console.log("User:", loggedInUser);

			// Retrieve the token
			const token = await loggedInUser.getIdToken(true);
			console.log("Token:", token);

			// Save token to localStorage (or secure storage)
			localStorage.setItem("token", token);

			// Set the user in your application state
			setUser(loggedInUser);
		} catch (error) {
			console.error("Error during sign-in:", error.message);
		}
	};

	const handleGithubSignIn = () => {
		signInWithPopup(auth, githubProvider)
			.then((result) => {
				const loggedInUser = result.user;
				console.log(loggedInUser);
				setUser(loggedInUser);
			})
			.catch((error) => {
				console.log("error", error.message);
			});
	};

	const doLogin = async (email, password) => {
		// setLoading(true);
		try {
			setErrorMessage("");
			const result = await signInWithEmailAndPassword(auth, email, password);
			const loggedInUser = result.user;
			const token = await loggedInUser.getIdToken();
			localStorage.setItem("token", token);
			setUser(loggedInUser);
		} catch (err) {
			console.log(err.code);
			setErrorMessage(getErrorMessage(err.code));
		}
	};

	const doRegister = async (email, password) => {
		try {
			setErrorMessage("");
			const result = await createUserWithEmailAndPassword(
				auth,
				email,
				password,
			);
			const newUser = result.user;
			const token = await newUser.getIdToken();
			localStorage.setItem("token", token);
			setUser(newUser);
		} catch (err) {
			console.log(err.code);
			setErrorMessage(getErrorMessage(err.code));
		}
	};

	const handleEmailPasswordLogin = async (event) => {
		event.preventDefault();

		if (!email || !password) {
			setErrorMessage("Please provide both email and password.");
			return;
		}

		await doLogin(email, password);
	};

	const handleRegister = async () => {
		if (!email || !password) {
			setErrorMessage("Please provide both email and password.");
			return;
		}
		await doRegister(email, password);
	};

	const handleSignOut = async () => {
		try {
			await signOut(auth);
			console.log("User Signed out successfully!");
			setUser(null);
		} catch (err) {
			console.log("error", err.message);
		}
	};

	const fetchSecureData = async () => {
		try {
			const currentUser = auth.currentUser;

			if (!currentUser) {
				console.log("No user is signed in.");
				return;
			}

			const token = await currentUser.getIdToken(true);

			localStorage.setItem("token", token);

			const response = await fetch("http://localhost:5001/secure-data", {
				headers: {
					Authorization: `Bearer ${token}`,
				},
			});

			if (response.ok) {
				const data = await response.json();
				console.log("Secure data:", data);
			} else {
				console.log("Failed to fetch secure data:", response.status);
			}
		} catch (error) {
			console.log("Error fetching secure data:", error.message);
		}
	};

	return (
		<div>
			{user ? (
				<>
					<button type="button" onClick={handleSignOut}>
						Sign Out
					</button>
					<button type="button" onClick={fetchSecureData}>
						Fetch Secure Data
					</button>
				</>
			) : (
				<div>
					<button type="button" onClick={handleGoogleSignIn}>
						Google Login
					</button>
					<button type="button" onClick={handleGithubSignIn}>
						Github Login
					</button>
					<form onSubmit={handleEmailPasswordLogin}>
						<input
							type="email"
							placeholder="Email"
							value={email}
							onChange={(event) => setEmail(event.target.value)}
						/>
						<input
							type="password"
							placeholder="Password"
							value={password}
							onChange={(event) => setPassword(event.target.value)}
						/>
						<button type="submit">Log in</button>
						<button type="button" onClick={handleRegister}>
							Register
						</button>
						{errorMessage && <p>{errorMessage}</p>}
					</form>
				</div>
			)}
			{user && (
				<div>
					<h3>User: {user.displayName}</h3>
					<p>Email: {user.email}</p>
				</div>
			)}
		</div>
	);
};

export default Login;
