import { run } from "@/lib/motion";
import { copyButton } from "./copy";
import { glide } from "./glide";
import { motionInvite, motionSwitch } from "./motion";
import { mug } from "./mug";
import { nav } from "./nav";
import { portrait } from "./portrait";

// The invitation and the switch come first: they change the length of the page, which the others measure.
motionInvite();
motionSwitch();
nav();
copyButton();
run(glide, portrait, mug);
