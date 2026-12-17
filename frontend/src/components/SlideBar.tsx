
import { ArrowRight, ArrowRightLeft, CircleChevronRight, CircleUserRound, Flag, Layers, Lightbulb, Mail, Notebook, NotebookPen, PanelsTopLeft, Shield, ToggleRight, Unplug, UserCog, Users, UsersRound } from "lucide-react";
import { Button } from "./ui/button";
import { Link, useLocation, useParams } from "react-router-dom";
import { Separator } from "./ui/separator";
import { HugeiconsIcon } from '@hugeicons/react';
import { Add01Icon, ArrowDataTransferHorizontalFreeIcons, ArrowDataTransferHorizontalIcon, CellsIcon, ConnectIcon, GalleryHorizontalIcon, Grid2x2Icon, Home01Icon, LayerIcon, Layers01Icon, Mail02Icon, Queue01Icon, Search01Icon, ShieldCheck, ToggleRightIcon, UsersIcon, UserIcon, UsersRoundIcon, Settings02Icon, UnionCircleIcon } from "@hugeicons/core-free-icons"
import { usePreferenceStore } from "@/store/userPreferences";
import { useShallow } from "zustand/react/shallow";



const SlideBar = () => {
  const location = useLocation();
  const username = window.localStorage.getItem("username");
  const { projectID } = useParams();

  const { globalProjectID } = usePreferenceStore(useShallow((state) => ({
    globalProjectID: state.globalProjectID
  })));

  return (
    <div className="w-60 min-h-screen border border-neutral-800 bg-neutral-900 text-gray-300">
      <div className="h-172 flex flex-col gap-2 mt-8 ">

        <div className="flex flex-col gap-2 pl-4 pr-3">

          <Link to={`projects/`}>
            <Button
              variant={(location.pathname === `/projects/` ? "secondary" : "ghost")}
              className="w-full justify-start rounded-xs"
            >
              <div className="flex items-center justify-center gap-2"> <HugeiconsIcon icon={CellsIcon}
                strokeWidth={2} className="!w-4.5 !h-4.5 shrink-0"
              /> Projects </div>
            </Button>
          </Link>

          <Link to={`projects/${globalProjectID}`}>
            <Button
              variant={(location.pathname === `/projects/${projectID}` || location.pathname.startsWith(`/projects/${projectID}/flags`)) ? "secondary" : "ghost"}
              className="w-full justify-start rounded-xs"
            >
              <div className="flex items-center justify-center gap-2">
                <HugeiconsIcon icon={ToggleRightIcon} strokeWidth={2} className="!w-4.5 !h-4.5 shrink-0" /> Flags </div>
            </Button>
          </Link>

          <Link to={`projects/${globalProjectID}/segments`}>
            <Button
              variant={
                location.pathname.startsWith(`/projects/${projectID}/segments`)
                  ? "secondary"
                  : "ghost"
              }
              className="w-full justify-start rounded-xs"
            >
              <HugeiconsIcon icon={UnionCircleIcon} strokeWidth={2} className="!w-4.5 !h-4.5 shrink-0" /> Segments
            </Button>
          </Link>

          <Link to={`/projects/${globalProjectID}/guardrails`}>
            <Button
              variant={
                location.pathname === `/projects/${projectID}/guardrails`
                  ? "secondary"
                  : "ghost"
              }
              className="w-full justify-start rounded-xs"
            >
              <HugeiconsIcon icon={ShieldCheck} strokeWidth={2} className="!w-4.5 !h-4.5 shrink-0" /> Guardrails
            </Button>
          </Link>

          <Link to={`projects/${globalProjectID}/members`}>
            <Button
              variant={
                location.pathname === `/projects/${projectID}/members`
                  ? "secondary"
                  : "ghost"
              }
              className="w-full justify-start rounded-xs"
            >
              <HugeiconsIcon icon={UsersRoundIcon} strokeWidth={2} className="!w-4.5 !h-4.5 shrink-0" /> Collaborate
            </Button>
          </Link>


          <Button variant="ghost" className="w-full justify-start rounded-xs">
            <div className="flex items-center justify-center gap-2">
              <HugeiconsIcon icon={ArrowDataTransferHorizontalIcon} strokeWidth={2} className="!w-4.5 !h-4.5 shrink-0" /> Activity </div>
          </Button>
        </div>


        <div className="mt-auto ">
          {/* <Separator className="bg-neutral-800" /> */}

          <div className="flex flex-col gap-1 mb-1 mt-1.5 pl-4 pr-3">

            <div className="rounded-xs border border-neutral-800">

              <Link to="/connect">

                <Button
                  variant={location.pathname === "/invitations" ? "secondary" :
                    "ghost"
                  }
                  className="w-full justify-start rounded-sm transition-colors duration-150"
                >
                  <div className="py-1 flex items-center gap-2 text-[#e6f542] ">
                    <HugeiconsIcon icon={ConnectIcon} strokeWidth={2} className="!w-4.5 !h-4.5 shrink-0" />
                    Connect </div>
                </Button>

              </Link>

            </div>

            <div>
              <Link to="/invitations">
                <Button
                  variant={location.pathname === "/invitations" ? "secondary" :
                    "ghost"
                  }
                  className="w-full justify-start rounded-sm"
                >
                  <div className="py-1 flex items-center gap-2">
                    <HugeiconsIcon icon={Mail02Icon} strokeWidth={2} className="!w-4.5 !h-4.5 shrink-0" />
                    Invitations </div>
                </Button>
              </Link>
            </div>

          </div>

          <Separator className="bg-neutral-800" />
          <div className=" flex  items-center text-sm justify-between mt-3 rounded-xs pl-6 pr-5 py-1.5 ">
            <div className="flex items-center gap-1.5 text-gray-300 rounded-full   bg-neutral-900/40 font-semibold">
              <div className="rounded-full bg-[#e6f542] text-neutral-900 h-5 w-5 flex items-center justify-center text-xs font-medium"> {username && username[0]} </div> {username}
            </div>

            <div>
              <HugeiconsIcon icon={Settings02Icon} strokeWidth={2} className="!w-5 !h-5 shrink-0 text-neutral-400" />
            </div>
            {/* <div className="text-black rounded-full px-2 bg-[#becf03] text-xs py-1 flex gap-1 items-center pl-3 cursor-pointer"> Logout <ArrowRight strokeWidth={1.5} className="size-3" /> </div> */}
          </div>
        </div>

      </div>
    </div>
  );
};

export default SlideBar;
