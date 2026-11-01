import { Component, inject } from "@angular/core";
import { SocketService } from "../../core/socket.service";
import { Title } from "./title/title";
import { Nav } from "./nav/nav";

@Component({
    selector: "app-canvas",
    templateUrl: "./canvas.html",
    styleUrl: "./canvas.css",
    imports: [Title, Nav],
})
export class Canvas {
    protected readonly socket = inject(SocketService);

    typeFrame: number = 0;
}
