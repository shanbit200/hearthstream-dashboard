import { LibraryScreen } from "@/components/Screen";
import { CinemaHome } from "@/components/home/CinemaHome";
import { GalleryHome } from "@/components/home/GalleryHome";
import { JournalHome } from "@/components/home/JournalHome";
import { TheatreHome } from "@/components/home/TheatreHome";
import { Message } from "@/components/ui";
import { useLibraryState } from "@/lib/library";
import { useThemeChoice } from "@/lib/theme";

const HOMES = { cinema: CinemaHome, journal: JournalHome, gallery: GalleryHome, theatre: TheatreHome };

export default function Home() {
  const { id } = useThemeChoice();
  const { library } = useLibraryState();
  const Layout = HOMES[id];
  return (
    <LibraryScreen key={id} bleedTop={id === "cinema" && Boolean(library?.videos.length)}>
      {(lib) => {
        const featured = lib.videos.find((v) => v.featured) ?? lib.videos[0];
        if (!featured) {
          return (
            <Message
              title="Your library is empty"
              body={lib.user.role === "admin" ? "Add your first video in Studio on the website, then pull down to refresh." : "No videos have been published yet. Pull down to check again."}
            />
          );
        }
        return <Layout library={lib} featured={featured} />;
      }}
    </LibraryScreen>
  );
}
