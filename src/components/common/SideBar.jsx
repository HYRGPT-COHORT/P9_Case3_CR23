import React from "react";
import { NavLink } from "react-router-dom";
import LogoutButton from "./LogoutButton";
import UserProfileCard from "./UserProfileCard";

const styles = {
  root: {
    backgroundColor: "#132028",
    height: "100%",        
    width: "100%",
    display: "flex",
    flexDirection: "column",
    padding: 14,
    overflow: "hidden",    
  },
  nav: { marginTop: 18, display: "flex", flexDirection: "column", gap: 8 },
  linkBase: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    padding: "10px 12px",
    borderRadius: 8,
    color: "#f1c84b",
    textDecoration: "none",
    fontWeight: 600,
    fontSize: 13,
  },
  linkActive: {
    backgroundColor: "rgba(241, 200, 75, 0.12)",
    outline: "1px solid rgba(241, 200, 75, 0.22)",
  },
};

export default function SideBar({
  user = { name: "-", email: "-", imageUrl: "", profile: "" },
  counts = { projects: 0, issues: 0 },
  links = [],
  profileCardProps = {},
}) {
  return (
    <aside style={styles.root}>
      <UserProfileCard
        name={user.name}
        email={user.email}
        imageUrl={user.imageUrl}
        profile={user.profile}
        projectsCount={counts.projects}
        issuesCount={counts.issues}
        {...profileCardProps}
      />

      <nav style={styles.nav}>
        {links.map((l) => (
          <NavLink
            key={l.to}
            to={l.to}
            style={({ isActive }) => ({
              ...styles.linkBase,
              ...(isActive ? styles.linkActive : null),
            })}
            end={l.end ?? false}
          >
            <span
              aria-hidden="true"
              style={{
                width: 18,
                height: 18,
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                border: "1px solid rgba(241,200,75,0.35)",
                borderRadius: 4,
                fontSize: 12,
                color: "#f1c84b",
              }}
            >
              {l.iconText || "•"}
            </span>
            <span>{l.label}</span>
          </NavLink>
        ))}
      </nav>

      <div style={{ marginTop: "auto" }}>
        <LogoutButton />
      </div>
    </aside>
  );
}
