import { run } from "@/lib/motion";
import { glide } from "./glide";
import { nav } from "./nav";

// Every page except the home page, which has home.ts.
nav();
run(glide);
