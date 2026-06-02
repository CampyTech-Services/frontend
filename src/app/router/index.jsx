import { createBrowserRouter } from "react-router-dom";
import App from "@/App";
import {
  AboutPage,
  AdvertisePage,
  BlogDetailPage,
  ContactPage,
  HomePage,
  NotFoundPage,
  PaymentReturnPage,
  PrivacyPolicyPage,
  SavedStoriesPage,
  ServicesPage,
  StudentPortalPage,
  TermsPage,
} from "@/features/home";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    children: [
      {
        index: true,
        element: <HomePage />,
      },
      {
        path: "about",
        element: <AboutPage />,
      },
      {
        path: "contact",
        element: <ContactPage />,
      },
      {
        path: "advertise",
        element: <AdvertisePage />,
      },
      {
        path: "privacy",
        element: <PrivacyPolicyPage />,
      },
      {
        path: "terms",
        element: <TermsPage />,
      },
      {
        path: "blog/:slug",
        element: <BlogDetailPage />,
      },
      {
        path: "saved",
        element: <SavedStoriesPage />,
      },
      {
        path: "services",
        element: <ServicesPage />,
      },
      {
        path: "student-portal",
        element: <StudentPortalPage />,
      },
      {
        path: "*",
        element: <NotFoundPage />,
      },
      {
        path: "payment",
        element: <PaymentReturnPage />,
      },
    ],
  },
]);
