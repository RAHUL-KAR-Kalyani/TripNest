import { useEffect, Suspense } from "react";
import { RouterProvider } from "react-router-dom";
import { SkeletonTheme } from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import axios from "axios";

import appRouter from "./routes/appRouter";
import { useDispatch } from "react-redux";
import { setUser, setInitializing } from "./redux/authSlice";

import "./App.css";
import PageLoader from "./components/extra/PageLoader";

function App() {
	const dispatch = useDispatch();

	useEffect(() => {
		document.title = "TripNest";

		const initializeAuth = async () => {
			try {
				const res = await axios.get(
					`${import.meta.env.VITE_USER_ENDPOINT}/profile`,
					{ withCredentials: true }
				);

				if (res.data.success) {
					dispatch(setUser(res.data.user));
				}
			} catch (error) {
				dispatch(setUser(null));
			} finally {
				dispatch(setInitializing(false));
			}
		};

		initializeAuth();
	}, [dispatch]);

	return (
		<SkeletonTheme baseColor="#ebe6df" highlightColor="#f7f4ef">
			<Suspense fallback={<PageLoader />}>
				<RouterProvider router={appRouter} />
			</Suspense>
		</SkeletonTheme>
	);
}

export default App;