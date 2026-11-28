import * as glMatrix from "gl-matrix";
import RAPIER from "@dimforge/rapier3d-simd-compat";

export class BaseSimulator {
    constructor() { }
    _initialize() {
        window.core = {};

        window.core.state = {};
        window.core.state.zoom = 24.0;
        window.core.state.scale = 2;
        window.core.state.width = window.innerWidth / window.core.state.scale;
        window.core.state.height = window.innerHeight / window.core.state.scale;
        window.core.state.ratio = window.core.state.width / window.core.state.height;
        window.core.state.shadowresolution = 4096;
        window.core.state.shadowwidth = window.core.state.shadowresolution / window.core.state.scale;
        window.core.state.shadowheight = window.core.state.shadowresolution / window.core.state.scale;
        window.core.state.debug = true;
        window.core.state.error = false;
        window.core.state.loaded = false;
        window.core.state.running = false;

        window.core.state.user = {};
        window.core.state.user.name = "Agent One";
        window.core.state.user.score = 0;
        window.core.state.user.health = 100;
        window.core.state.user.magic = 100;
        window.core.state.user.speed = 3.0;
        window.core.state.user.attempts = 3;
        window.core.state.user.translationx = 0;
        window.core.state.user.translationz = 0;
        window.core.state.user.direction = 0;
        window.core.state.user.velocity = 0;
        window.core.state.user.gravity = -4.905;
        window.core.state.user.jump = false;
        window.core.state.user.jumpspeed = 5.5;
        window.core.state.user.projectionmode = "orthographic";
        window.core.state.user.transportationmode = "character";

        window.core.dom = {};
        window.core.dom.viewport = document.getElementById("viewport");
        window.core.dom.canvas = document.getElementById("canvas");
        window.core.dom.progress = document.getElementById("progress");
        window.core.dom.error = document.getElementById("error");
        window.core.dom.title = document.getElementById("title");
        window.core.dom.message = document.getElementById("message");

        window.core.font = {};
        window.core.font.black = new FontFace('font_black', 'url("https://localhost:8080/resource/ttf/supermolot/supermolot_black.ttf")', { style: 'normal' });
        window.core.font.bold = new FontFace('font_bold', 'url("https://localhost:8080/resource/ttf/supermolot/supermolot_bold.ttf")', { style: 'normal' });
        window.core.font.regular = new FontFace('font_regular', 'url("https://localhost:8080/resource/ttf/supermolot/supermolot_regular.ttf")', { style: 'normal' });
        window.core.font.light = new FontFace('font_light', 'url("https://localhost:8080/resource/ttf/supermolot/supermolot_light.ttf")', { style: 'normal' });
        window.core.font.thin = new FontFace('font_thin', 'url("https://localhost:8080/resource/ttf/supermolot/supermolot_thin.ttf")', { style: 'normal' });

        window.core.timer = {};
        window.core.timer.begin = 0;
        window.core.timer.delta = 0;
        window.core.timer.end = 0;
        window.core.timer.increment = 120.0;
        window.core.timer.frame = 0;

        window.core.physics = {};
        window.core.physics.context = new RAPIER.World({ x: 0.0, y: -9.81, z: 0.0 });
        window.core.physics.queue = new RAPIER.EventQueue(true);

        window.core.audio = {};
        window.core.audio.context = new AudioContext({ latencyHint: "interactive", sampleRate: 44100 });
        window.core.audio.context.listener.positionX.setValueAtTime(0, window.core.audio.context.currentTime);
        window.core.audio.context.listener.positionY.setValueAtTime(0, window.core.audio.context.currentTime);
        window.core.audio.context.listener.positionZ.setValueAtTime(0, window.core.audio.context.currentTime);
        window.core.audio.context.listener.forwardX.setValueAtTime(0, window.core.audio.context.currentTime);
        window.core.audio.context.listener.forwardY.setValueAtTime(0, window.core.audio.context.currentTime);
        window.core.audio.context.listener.forwardZ.setValueAtTime(-1, window.core.audio.context.currentTime);
        window.core.audio.context.listener.upX.setValueAtTime(0, window.core.audio.context.currentTime);
        window.core.audio.context.listener.upY.setValueAtTime(1, window.core.audio.context.currentTime);
        window.core.audio.context.listener.upZ.setValueAtTime(0, window.core.audio.context.currentTime);

        window.core.graphics3d = {};
        window.core.graphics3d.context = new OffscreenCanvas(window.core.state.width, window.core.state.height).getContext("webgl2");
        window.core.graphics3d.context.getExtension("EXT_color_buffer_float");
        window.core.graphics3d.context.canvas.width = window.core.state.width;
        window.core.graphics3d.context.canvas.height = window.core.state.height;

        window.core.graphics2d = {};
        window.core.graphics2d.context = new OffscreenCanvas(window.core.state.width, window.core.state.height).getContext("2d");
        window.core.graphics2d.context.canvas.width = window.core.state.width;
        window.core.graphics2d.context.canvas.height = window.core.state.height;

        window.core.graphics = {};
        window.core.graphics.context = document.getElementById("canvas").getContext("2d");
        window.core.graphics.context.canvas.width = window.core.state.width;
        window.core.graphics.context.canvas.height = window.core.state.height;

        window.content = {};

        window.content.collisionmap = new Map();

        window.content.camera = {};
        if (window.core.state.user.projectionmode === "perspective") {
            window.content.camera.uniformbuffersource = new Float32Array([
                ...glMatrix.mat4.perspective(glMatrix.mat4.create(), glMatrix.glMatrix.toRadian(35.0), window.core.state.ratio, 0.1, 1000.0),
                ...glMatrix.mat4.lookAt(glMatrix.mat4.create(), [0.0, window.core.state.zoom, window.core.state.zoom], [0.0, 0.0, 0.0], [0.0, 1.0, 0.0]),
                ...glMatrix.vec4.set(glMatrix.vec4.create(), 0.0, window.core.state.zoom, window.core.state.zoom, 0.0),
            ]);
        }
        if (window.core.state.user.projectionmode === "orthographic") {
            window.content.camera.uniformbuffersource = new Float32Array([
                ...glMatrix.mat4.ortho(glMatrix.mat4.create(), -window.core.state.zoom * window.core.state.ratio, window.core.state.zoom * window.core.state.ratio, -window.core.state.zoom, window.core.state.zoom, 0.1, 1000.0),
                ...glMatrix.mat4.lookAt(glMatrix.mat4.create(), [0.0, window.core.state.zoom, window.core.state.zoom], [0.0, 0.0, 0.0], [0.0, 1.0, 0.0]),
                ...glMatrix.vec4.set(glMatrix.vec4.create(), 0.0, window.core.state.zoom, window.core.state.zoom, 0.0),
            ]);
        }
        window.content.camera.uniformbuffer = window.core.graphics3d.context.createBuffer();
        window.core.graphics3d.context.bindBuffer(window.core.graphics3d.context.UNIFORM_BUFFER, window.content.camera.uniformbuffer);
        window.core.graphics3d.context.bufferData(window.core.graphics3d.context.UNIFORM_BUFFER, window.content.camera.uniformbuffersource, window.core.graphics3d.context.STATIC_DRAW);
        window.core.graphics3d.context.bindBuffer(window.core.graphics3d.context.UNIFORM_BUFFER, null);

        window.content.light = {};
        window.content.light.uniformbuffersource = new Float32Array([
            ...glMatrix.mat4.ortho(glMatrix.mat4.create(), -64.0, 64.0, -64.0, 64.0, -64.0, 64.0),
            ...glMatrix.mat4.lookAt(glMatrix.mat4.create(), [0.0, 0.1, 0.1], [0.0, 0.0, 0.0], [0.0, 1.0, 0.0]),
            ...glMatrix.vec4.set(glMatrix.vec4.create(), 0.0, 64.0, 64.0, 0.0),
            ...[0.79, 0.44, 0.54, 0.0, 0.39, 0.35, 0.60, 0.0, -0.34, -0.18, -0.27, 0.0, -0.29, -0.06, 0.01, 0.0, -0.11, -0.05, -0.12, 0.0, -0.26, -0.22, -0.47, 0.0, -0.16, -0.09, -0.15, 0.0, 0.56, 0.21, 0.14, 0.0, 0.21, -0.05, -0.30, 0.0]
        ]);
        window.content.light.uniformbuffer = window.core.graphics3d.context.createBuffer();
        window.core.graphics3d.context.bindBuffer(window.core.graphics3d.context.UNIFORM_BUFFER, window.content.light.uniformbuffer);
        window.core.graphics3d.context.bufferData(window.core.graphics3d.context.UNIFORM_BUFFER, window.content.light.uniformbuffersource, window.core.graphics3d.context.STATIC_DRAW);
        window.core.graphics3d.context.bindBuffer(window.core.graphics3d.context.UNIFORM_BUFFER, null);

        window.content.user = {};
        window.content.user.uniformbuffersource = new Float32Array([
            ...glMatrix.mat4.create(),
            ...glMatrix.mat4.create()
        ]);
        window.content.user.uniformbuffer = window.core.graphics3d.context.createBuffer();
        window.core.graphics3d.context.bindBuffer(window.core.graphics3d.context.UNIFORM_BUFFER, window.content.user.uniformbuffer);
        window.core.graphics3d.context.bufferData(window.core.graphics3d.context.UNIFORM_BUFFER, window.content.user.uniformbuffersource, window.core.graphics3d.context.STATIC_DRAW);
        window.core.graphics3d.context.bindBuffer(window.core.graphics3d.context.UNIFORM_BUFFER, null);

        window.content.stage = {};

        window.content.stage.rigidbodydesc = RAPIER.RigidBodyDesc.fixed();
        window.content.stage.rigidbody = window.core.physics.context.createRigidBody(window.content.stage.rigidbodydesc);
        window.content.stage.rigidbody.setTranslation({ x: 0.0, y: 0.0, z: 0.0 }, true);
        window.content.stage.rigidbody.setRotation({ x: 0.0, y: 0.0, z: 0.0, w: 1.0 }, true);

        window.content.stage.colliderdescfloor = RAPIER.ColliderDesc.cuboid(32, 1, 32);
        window.content.stage.colliderdescfloor.setActiveEvents(RAPIER.ActiveEvents.COLLISION_EVENTS);
        window.content.stage.colliderdescfloor.setTranslation(0.0, 0.0, 0.0);
        window.content.stage.colliderdescfloor.setRotation({ x: 0.0, y: 0.0, z: 0.0, w: 1.0 });
        window.content.stage.collider = window.core.physics.context.createCollider(window.content.stage.colliderdescfloor, window.content.stage.rigidbody);

        window.content.stage.colliderdescwallpx = RAPIER.ColliderDesc.cuboid(1, 4, 34);
        window.content.stage.colliderdescwallpx.setActiveEvents(RAPIER.ActiveEvents.COLLISION_EVENTS);
        window.content.stage.colliderdescwallpx.setTranslation(33.0, 3.0, 0.0);
        window.content.stage.colliderdescwallpx.setRotation({ x: 0.0, y: 0.0, z: 0.0, w: 1.0 });
        window.content.stage.collider = window.core.physics.context.createCollider(window.content.stage.colliderdescwallpx, window.content.stage.rigidbody);

        window.content.stage.colliderdescwallnx = RAPIER.ColliderDesc.cuboid(1, 4, 34);
        window.content.stage.colliderdescwallnx.setActiveEvents(RAPIER.ActiveEvents.COLLISION_EVENTS);
        window.content.stage.colliderdescwallnx.setTranslation(-33.0, 3.0, 0.0);
        window.content.stage.colliderdescwallnx.setRotation({ x: 0.0, y: 0.0, z: 0.0, w: 1.0 });
        window.content.stage.collider = window.core.physics.context.createCollider(window.content.stage.colliderdescwallnx, window.content.stage.rigidbody);

        window.content.stage.colliderdescwallpz = RAPIER.ColliderDesc.cuboid(34, 4, 1);
        window.content.stage.colliderdescwallpz.setActiveEvents(RAPIER.ActiveEvents.COLLISION_EVENTS);
        window.content.stage.colliderdescwallpz.setTranslation(0.0, 3.0, 33.0);
        window.content.stage.colliderdescwallpz.setRotation({ x: 0.0, y: 0.0, z: 0.0, w: 1.0 });
        window.content.stage.collider = window.core.physics.context.createCollider(window.content.stage.colliderdescwallpz, window.content.stage.rigidbody);

        window.content.stage.colliderdescwallnz = RAPIER.ColliderDesc.cuboid(34, 4, 1);
        window.content.stage.colliderdescwallnz.setActiveEvents(RAPIER.ActiveEvents.COLLISION_EVENTS);
        window.content.stage.colliderdescwallnz.setTranslation(0.0, 3.0, -33.0);
        window.content.stage.colliderdescwallnz.setRotation({ x: 0.0, y: 0.0, z: 0.0, w: 1.0 });
        window.content.stage.collider = window.core.physics.context.createCollider(window.content.stage.colliderdescwallnz, window.content.stage.rigidbody);

        window.content.collisionmap.set(window.content.stage.collider.handle, "stage");

        window.content.staircase = {};
        window.content.staircase.rigidbodydesc = RAPIER.RigidBodyDesc.fixed();
        window.content.staircase.rigidbody = window.core.physics.context.createRigidBody(window.content.staircase.rigidbodydesc);
        window.content.staircase.rigidbody.setTranslation({ x: 26.0, y: 1.0, z: 0.0 }, true);
        window.content.staircase.rigidbody.setRotation({ x: 0.0, y: 0.0, z: 0.0, w: 1.0 }, true);
        window.content.staircase.stepcount = 12.0;
        window.content.staircase.stepsize = 0.25;
        window.content.staircase.stepx = window.content.staircase.stepsize;
        window.content.staircase.stepy = window.content.staircase.stepsize;
        for (let s = 0; s < window.content.staircase.stepcount; s++) {
            window.content.staircase.colliderdesc = RAPIER.ColliderDesc.cuboid(window.content.staircase.stepsize, window.content.staircase.stepsize, 1);
            window.content.staircase.colliderdesc.setActiveEvents(RAPIER.ActiveEvents.COLLISION_EVENTS);
            window.content.staircase.colliderdesc.setTranslation(window.content.staircase.stepx, window.content.staircase.stepy, 0.0);
            window.content.staircase.collider = window.core.physics.context.createCollider(window.content.staircase.colliderdesc, window.content.staircase.rigidbody);
            window.content.collisionmap.set(window.content.staircase.collider.handle, "stair");
            window.content.staircase.stepx += window.content.staircase.stepsize * 2;
            window.content.staircase.stepy += window.content.staircase.stepsize * 2;
        }


        window.content.ball = {};
        window.content.ball.colliderdesc = RAPIER.ColliderDesc.ball(1.0);
        window.content.ball.colliderdesc.setActiveEvents(RAPIER.ActiveEvents.COLLISION_EVENTS);
        window.content.ball.rigidbodydesc = RAPIER.RigidBodyDesc.dynamic();
        window.content.ball.rigidbody = window.core.physics.context.createRigidBody(window.content.ball.rigidbodydesc);
        window.content.ball.rigidbody.setTranslation({ x: -3.0, y: 3.0, z: 0.0 }, true);
        window.content.ball.rigidbody.setRotation({ x: 0.0, y: 0.0, z: 0.0, w: 1.0 }, true);
        window.content.ball.collider = window.core.physics.context.createCollider(window.content.ball.colliderdesc, window.content.ball.rigidbody);
        window.content.collisionmap.set(window.content.ball.collider.handle, "ball");

        /*         window.content.jointa = {};
                window.content.jointa.colliderdesc = RAPIER.ColliderDesc.ball(0.25);
                window.content.jointa.rigidbodydesc = RAPIER.RigidBodyDesc.fixed();
                window.content.jointa.rigidbody = window.core.physics.context.createRigidBody(window.content.jointa.rigidbodydesc);
                window.content.jointa.rigidbody.setTranslation({ x: 3.0, y: 8.0, z: 0.0 }, true);        
                window.content.jointa.collider = window.core.physics.context.createCollider(window.content.jointa.colliderdesc, window.content.jointa.rigidbody);
                window.content.collisionmap.set(window.content.jointa.collider.handle, "jointa");
        
                window.content.jointb = {};
                window.content.jointb.colliderdesc = RAPIER.ColliderDesc.ball(0.75);
                window.content.jointb.rigidbodydesc = RAPIER.RigidBodyDesc.dynamic();
                window.content.jointb.rigidbody = window.core.physics.context.createRigidBody(window.content.jointb.rigidbodydesc);
                window.content.jointb.rigidbody.setTranslation({ x: 3.0, y: 5.0, z: 0.0 }, true);  
                window.content.jointb.collider = window.core.physics.context.createCollider(window.content.jointb.colliderdesc, window.content.jointb.rigidbody);
                window.content.collisionmap.set(window.content.jointa.collider.handle, "jointb");
        
                window.content.params = RAPIER.JointData.prismatic({ x: 0.0, y: 5.0, z: 0.0 }, { x: 0.0, y: 0.0, z: 0.0 }, { x: 0.0, y: 0.0, z: 0.0 });
                window.content.bone = window.core.physics.context.createImpulseJoint(window.content.params, window.content.jointa.rigidbody, window.content.jointb.rigidbody, true);
         */
        if (window.core.state.user.transportationmode === "character") {
            window.content.character = {};
            window.content.character.colliderdesc = RAPIER.ColliderDesc.capsule(0.5, 0.5);
            window.content.character.rigidbodydesc = RAPIER.RigidBodyDesc.kinematicPositionBased();
            window.content.character.rigidbody = window.core.physics.context.createRigidBody(window.content.character.rigidbodydesc);
            window.content.character.rigidbody.setTranslation({ x: 0.0, y: 4.0, z: 0.0 }, true);
            window.content.character.rigidbody.setRotation({ x: 0.0, y: 0.0, z: 0.0, w: 1.0 }, true);
            window.content.character.collider = window.core.physics.context.createCollider(window.content.character.colliderdesc, window.content.character.rigidbody);
            window.content.character.collider.setActiveEvents(RAPIER.ActiveEvents.COLLISION_EVENTS);
            window.content.character.controller = window.core.physics.context.createCharacterController(0.01);
            window.content.character.controller.setUp({ x: 0.0, y: 1.0, z: 0.0 });
            window.content.character.controller.setMaxSlopeClimbAngle(45 * Math.PI / 180);
            window.content.character.controller.setMinSlopeSlideAngle(30 * Math.PI / 180);
            window.content.character.controller.enableAutostep(0.5, 0.2, true);
            window.content.character.controller.enableSnapToGround(0.5);
            window.content.character.controller.setApplyImpulsesToDynamicBodies(true);
            window.content.collisionmap.set(window.content.character.collider.handle, "character");
        }
        if (window.core.state.user.transportationmode === "vehicle") {
            const hw = 0.3;
            const hh = 0.15;
            window.content.vehicle = {};
            window.content.vehicle.FRONT_SIDE_DRIVER_WHEEL = 0;
            window.content.vehicle.FRONT_SIDE_PASSENGER_WHEEL = 1;
            window.content.vehicle.BACK_SIDE_DRIVER_WHEEL = 2;
            window.content.vehicle.BACK_SIDE_PASSENGER_WHEEL = 3;
            window.content.vehicle.chassisConnectionCs0 = { x: hw * 1.5, y: -hh, z: hw };
            window.content.vehicle.chassisConnectionCs1 = { x: hw * 1.5, y: -hh, z: -hw };
            window.content.vehicle.chassisConnectionCs2 = { x: -hw * 1.5, y: -hh, z: hw };
            window.content.vehicle.chassisConnectionCs3 = { x: -hw * 1.5, y: -hh, z: -hw };
            window.content.vehicle.directionCs = { x: 0.0, y: -1.0, z: 0.0 };
            window.content.vehicle.axleCs = { x: 0.0, y: 0.0, z: 1.0 };
            window.content.vehicle.suspensionRestLength = hh;
            window.content.vehicle.radius = hh / 4.0;
            window.content.vehicle.wheelSteering = 0;
            window.content.vehicle.wheelEngineForce = 10.0;
            window.content.vehicle.wheelBrake = 10.0;
            window.content.vehicle.colliderdesc = RAPIER.ColliderDesc.cuboid(hw * 2.0, hh, hw);
            window.content.vehicle.colliderdesc.setDensity(100.0);
            window.content.vehicle.rigidbodydesc = RAPIER.RigidBodyDesc.dynamic();
            window.content.vehicle.rigidbody = window.core.physics.context.createRigidBody(window.content.vehicle.rigidbodydesc);
            window.content.vehicle.rigidbody.setTranslation({ x: 0.0, y: 2.0, z: 0.0 }, true);
            window.content.vehicle.rigidbody.setRotation({ x: 0.0, y: 0.0, z: 0.0, w: 1.0 }, true);
            window.content.vehicle.collider = window.core.physics.context.createCollider(window.content.vehicle.colliderdesc, window.content.vehicle.rigidbody);
            window.content.vehicle.collider.setActiveEvents(RAPIER.ActiveEvents.COLLISION_EVENTS);
            window.content.vehicle.controller = window.core.physics.context.createVehicleController(window.content.vehicle.rigidbody);
            window.content.vehicle.controller.addWheel(window.content.vehicle.chassisConnectionCs0, window.content.vehicle.directionCs, window.content.vehicle.axleCs, window.content.vehicle.suspensionRestLength, window.content.vehicle.radius);
            window.content.vehicle.controller.setWheelSuspensionStiffness(window.content.vehicle.FRONT_SIDE_DRIVER_WHEEL, 100.0);
            window.content.vehicle.controller.setWheelSuspensionCompression(window.content.vehicle.FRONT_SIDE_DRIVER_WHEEL, 10.0);
            window.content.vehicle.controller.setWheelSuspensionRelaxation(window.content.vehicle.FRONT_SIDE_DRIVER_WHEEL, 10.0);

            window.content.vehicle.controller.addWheel(window.content.vehicle.chassisConnectionCs1, window.content.vehicle.directionCs, window.content.vehicle.axleCs, window.content.vehicle.suspensionRestLength, window.content.vehicle.radius);
            window.content.vehicle.controller.setWheelSuspensionStiffness(window.content.vehicle.FRONT_SIDE_PASSENGER_WHEEL, 100.0);
            window.content.vehicle.controller.setWheelSuspensionCompression(window.content.vehicle.FRONT_SIDE_PASSENGER_WHEEL, 10.0);
            window.content.vehicle.controller.setWheelSuspensionRelaxation(window.content.vehicle.FRONT_SIDE_PASSENGER_WHEEL, 10.0);

            window.content.vehicle.controller.addWheel(window.content.vehicle.chassisConnectionCs2, window.content.vehicle.directionCs, window.content.vehicle.axleCs, window.content.vehicle.suspensionRestLength, window.content.vehicle.radius);
            window.content.vehicle.controller.setWheelSuspensionStiffness(window.content.vehicle.BACK_SIDE_DRIVER_WHEEL, 100.0);
            window.content.vehicle.controller.setWheelSuspensionCompression(window.content.vehicle.BACK_SIDE_DRIVER_WHEEL, 10.0);
            window.content.vehicle.controller.setWheelSuspensionRelaxation(window.content.vehicle.BACK_SIDE_DRIVER_WHEEL, 10.0);

            window.content.vehicle.controller.addWheel(window.content.vehicle.chassisConnectionCs3, window.content.vehicle.directionCs, window.content.vehicle.axleCs, window.content.vehicle.suspensionRestLength, window.content.vehicle.radius);
            window.content.vehicle.controller.setWheelSuspensionStiffness(window.content.vehicle.BACK_SIDE_PASSENGER_WHEEL, 100.0);
            window.content.vehicle.controller.setWheelSuspensionCompression(window.content.vehicle.BACK_SIDE_PASSENGER_WHEEL, 10.0);
            window.content.vehicle.controller.setWheelSuspensionRelaxation(window.content.vehicle.BACK_SIDE_PASSENGER_WHEEL, 10.0);

            window.content.collisionmap.set(window.content.vehicle.collider.handle, "vehicle");
        }

        window.renderer = {};
        /**--------------------- Debugging Start ---------------------*/
        window.renderer.debugging = {};
        window.renderer.debugging.vertexshadersource = "#version 300 es\n precision mediump float; layout(std140) uniform Camera { mat4 camera_projection; mat4 camera_observation; vec3 camera_position;};layout(std140) uniform User { mat4 user_background;mat4 user_foreground;};layout(location = 0) in vec3 position_attribute; layout(location = 1) in vec4 color_attribute; out vec4 shared_color; void main(void) {shared_color = color_attribute; gl_Position = camera_projection * camera_observation * user_background * vec4(position_attribute, 1.0f); }";
        window.renderer.debugging.fragmentshadersource = "#version 300 es\n precision mediump float; layout(std140) uniform Camera { mat4 camera_projection; mat4 camera_observation; vec3 camera_position; };layout(std140) uniform User { mat4 user_background; mat4 user_foreground; };in vec4 shared_color; out vec4 final_color; void main(void) { final_color = shared_color * vec4(1.0); }";

        window.renderer.debugging.vertexshader = window.core.graphics3d.context.createShader(window.core.graphics3d.context.VERTEX_SHADER);
        window.core.graphics3d.context.shaderSource(window.renderer.debugging.vertexshader, window.renderer.debugging.vertexshadersource);
        window.core.graphics3d.context.compileShader(window.renderer.debugging.vertexshader);

        window.renderer.debugging.fragmentshader = window.core.graphics3d.context.createShader(window.core.graphics3d.context.FRAGMENT_SHADER);
        window.core.graphics3d.context.shaderSource(window.renderer.debugging.fragmentshader, window.renderer.debugging.fragmentshadersource);
        window.core.graphics3d.context.compileShader(window.renderer.debugging.fragmentshader);

        window.renderer.debugging.program = window.core.graphics3d.context.createProgram();
        window.core.graphics3d.context.attachShader(window.renderer.debugging.program, window.renderer.debugging.vertexshader);
        window.core.graphics3d.context.attachShader(window.renderer.debugging.program, window.renderer.debugging.fragmentshader);
        window.core.graphics3d.context.linkProgram(window.renderer.debugging.program);

        window.renderer.debugging.attributes = window.core.physics.context.debugRender();

        window.renderer.debugging.vertexarray = window.core.graphics3d.context.createVertexArray();
        window.core.graphics3d.context.bindVertexArray(window.renderer.debugging.vertexarray);

        window.renderer.debugging.vertexbuffer = window.core.graphics3d.context.createBuffer();
        window.core.graphics3d.context.bindBuffer(window.core.graphics3d.context.ARRAY_BUFFER, window.renderer.debugging.vertexbuffer);
        window.core.graphics3d.context.bufferData(window.core.graphics3d.context.ARRAY_BUFFER, window.renderer.debugging.attributes.vertices, window.core.graphics3d.context.STATIC_DRAW);
        window.core.graphics3d.context.enableVertexAttribArray(0);
        window.core.graphics3d.context.vertexAttribPointer(0, 3, window.core.graphics3d.context.FLOAT, true, 0, 0);

        window.renderer.debugging.colorbuffer = window.core.graphics3d.context.createBuffer();
        window.core.graphics3d.context.bindBuffer(window.core.graphics3d.context.ARRAY_BUFFER, window.renderer.debugging.colorbuffer);
        window.core.graphics3d.context.bufferData(window.core.graphics3d.context.ARRAY_BUFFER, window.renderer.debugging.attributes.colors, window.core.graphics3d.context.STATIC_DRAW);
        window.core.graphics3d.context.enableVertexAttribArray(1);
        window.core.graphics3d.context.vertexAttribPointer(1, 4, window.core.graphics3d.context.FLOAT, true, 0, 0);

        window.renderer.debugging.vertexcount = window.renderer.debugging.attributes.vertices.length / 4;

        window.core.graphics3d.context.bindVertexArray(null);

        if (!window.core.graphics3d.context.getShaderParameter(window.renderer.debugging.vertexshader, window.core.graphics3d.context.COMPILE_STATUS)) {
            console.debug(`debugging vertex shader log: ${window.core.graphics3d.context.getShaderInfoLog(window.renderer.debugging.vertexshader)}`);
        }
        if (!window.core.graphics3d.context.getShaderParameter(window.renderer.debugging.fragmentshader, window.core.graphics3d.context.COMPILE_STATUS)) {
            console.debug(`debugging fragment shader log: ${window.core.graphics3d.context.getShaderInfoLog(window.renderer.debugging.fragmentshader)}`);
        }
        if (!window.core.graphics3d.context.getProgramParameter(window.renderer.debugging.program, window.core.graphics3d.context.LINK_STATUS)) {
            console.debug(`debugging program log: ${window.core.graphics3d.context.getProgramInfoLog(window.renderer.debugging.program)}`);
        }
        /**--------------------- Debugging End ---------------------*/


        /**--------------------- Shadowing Start ---------------------*/
        window.renderer.shadowing = {};
        window.renderer.shadowing.vertexshadersource = "#version 300 es\n precision mediump float; void main(void){gl_Position=vec4(1.0);}";
        window.renderer.shadowing.fragmentshadersource = "#version 300 es\n precision mediump float; out vec4 final_color; void main(void){final_color=vec4(1.0);}";

        window.renderer.shadowing.vertexshader = window.core.graphics3d.context.createShader(window.core.graphics3d.context.VERTEX_SHADER);
        window.core.graphics3d.context.shaderSource(window.renderer.shadowing.vertexshader, window.renderer.shadowing.vertexshadersource);
        window.core.graphics3d.context.compileShader(window.renderer.shadowing.vertexshader);

        window.renderer.shadowing.fragmentshader = window.core.graphics3d.context.createShader(window.core.graphics3d.context.FRAGMENT_SHADER);
        window.core.graphics3d.context.shaderSource(window.renderer.shadowing.fragmentshader, window.renderer.shadowing.fragmentshadersource);
        window.core.graphics3d.context.compileShader(window.renderer.shadowing.fragmentshader);

        window.renderer.shadowing.program = window.core.graphics3d.context.createProgram();
        window.core.graphics3d.context.attachShader(window.renderer.shadowing.program, window.renderer.shadowing.vertexshader);
        window.core.graphics3d.context.attachShader(window.renderer.shadowing.program, window.renderer.shadowing.fragmentshader);
        window.core.graphics3d.context.linkProgram(window.renderer.shadowing.program);

        window.renderer.shadowing.texture = window.core.graphics3d.context.createTexture();
        window.core.graphics3d.context.bindTexture(window.core.graphics3d.context.TEXTURE_2D, window.renderer.shadowing.texture);
        window.core.graphics3d.context.texParameteri(window.core.graphics3d.context.TEXTURE_2D, window.core.graphics3d.context.TEXTURE_WRAP_S, window.core.graphics3d.context.CLAMP_TO_EDGE);
        window.core.graphics3d.context.texParameteri(window.core.graphics3d.context.TEXTURE_2D, window.core.graphics3d.context.TEXTURE_WRAP_T, window.core.graphics3d.context.CLAMP_TO_EDGE);
        window.core.graphics3d.context.texParameteri(window.core.graphics3d.context.TEXTURE_2D, window.core.graphics3d.context.TEXTURE_MIN_FILTER, window.core.graphics3d.context.NEAREST);
        window.core.graphics3d.context.texParameteri(window.core.graphics3d.context.TEXTURE_2D, window.core.graphics3d.context.TEXTURE_MAG_FILTER, window.core.graphics3d.context.NEAREST);
        window.core.graphics3d.context.texImage2D(window.core.graphics3d.context.TEXTURE_2D, 0, window.core.graphics3d.context.DEPTH_COMPONENT32F, window.core.state.shadowwidth, window.core.state.shadowheight, 0, window.core.graphics3d.context.DEPTH_COMPONENT, window.core.graphics3d.context.FLOAT, null);
        window.core.graphics3d.context.bindTexture(window.core.graphics3d.context.TEXTURE_2D, null);

        window.renderer.shadowing.framebuffer = window.core.graphics3d.context.createFramebuffer();
        window.core.graphics3d.context.bindFramebuffer(window.core.graphics3d.context.FRAMEBUFFER, window.renderer.shadowing.framebuffer);
        window.core.graphics3d.context.framebufferTexture2D(window.core.graphics3d.context.FRAMEBUFFER, window.core.graphics3d.context.DEPTH_ATTACHMENT, window.core.graphics3d.context.TEXTURE_2D, window.renderer.shadowing.texture, 0);

        if (!window.core.graphics3d.context.getShaderParameter(window.renderer.shadowing.vertexshader, window.core.graphics3d.context.COMPILE_STATUS)) {
            console.debug(`shadowing vertex shader log: ${window.core.graphics3d.context.getShaderInfoLog(window.renderer.shadowing.vertexshader)}`);
        }
        if (!window.core.graphics3d.context.getShaderParameter(window.renderer.shadowing.fragmentshader, window.core.graphics3d.context.COMPILE_STATUS)) {
            console.debug(`shadowing fragment shader log: ${window.core.graphics3d.context.getShaderInfoLog(window.renderer.shadowing.fragmentshader)}`);
        }
        if (!window.core.graphics3d.context.getProgramParameter(window.renderer.shadowing.program, window.core.graphics3d.context.LINK_STATUS)) {
            console.debug(`shadowing program log: ${window.core.graphics3d.context.getProgramInfoLog(window.renderer.shadowing.program)}`);
        }
        switch (window.core.graphics3d.context.checkFramebufferStatus(window.core.graphics3d.context.FRAMEBUFFER)) {
            case window.core.graphics3d.context.FRAMEBUFFER_UNSUPPORTED:
                console.debug(`shadowing framebuffer log: framebuffer unsupported attachment`);
                break;
            case window.core.graphics3d.context.FRAMEBUFFER_INCOMPLETE_ATTACHMENT:
                console.debug(`shadowing framebuffer log: framebuffer incomplete attachment`);
                break;
            case window.core.graphics3d.context.FRAMEBUFFER_INCOMPLETE_DIMENSIONS:
                console.debug(`shadowing framebuffer log: framebuffer incomplete dimensions`);
                break;
            case window.core.graphics3d.context.FRAMEBUFFER_INCOMPLETE_MULTISAMPLE:
                console.debug(`shadowing framebuffer log: framebuffer incomplete multisample`);
                break;
            case window.core.graphics3d.context.FRAMEBUFFER_INCOMPLETE_MISSING_ATTACHMENT:
                console.debug(`shadowing framebuffer log: framebuffer incomplete missing attachment`);
                break;
            case window.core.graphics3d.context.FRAMEBUFFER_UNDEFINED:
                console.debug(`shadowing framebuffer log: framebuffer undefined`);
                break;
            default:
                break;
        }
        window.core.graphics3d.context.bindFramebuffer(window.core.graphics3d.context.FRAMEBUFFER, null);
        /**--------------------- Shadowing End ---------------------*/


        /**--------------------- Lighting Start ---------------------*/
        window.renderer.lighting = {};
        window.renderer.lighting.vertexshadersource = "#version 300 es\n precision mediump float; void main(void){gl_Position=vec4(1.0);}";
        window.renderer.lighting.fragmentshadersource = "#version 300 es\n precision mediump float; out vec4 final_color; void main(void){final_color=vec4(1.0);}";

        window.renderer.lighting.vertexshader = window.core.graphics3d.context.createShader(window.core.graphics3d.context.VERTEX_SHADER);
        window.core.graphics3d.context.shaderSource(window.renderer.lighting.vertexshader, window.renderer.lighting.vertexshadersource);
        window.core.graphics3d.context.compileShader(window.renderer.lighting.vertexshader);

        window.renderer.lighting.fragmentshader = window.core.graphics3d.context.createShader(window.core.graphics3d.context.FRAGMENT_SHADER);
        window.core.graphics3d.context.shaderSource(window.renderer.lighting.fragmentshader, window.renderer.lighting.fragmentshadersource);
        window.core.graphics3d.context.compileShader(window.renderer.lighting.fragmentshader);

        window.renderer.lighting.program = window.core.graphics3d.context.createProgram();
        window.core.graphics3d.context.attachShader(window.renderer.lighting.program, window.renderer.lighting.vertexshader);
        window.core.graphics3d.context.attachShader(window.renderer.lighting.program, window.renderer.lighting.fragmentshader);
        window.core.graphics3d.context.linkProgram(window.renderer.lighting.program);

        if (!window.core.graphics3d.context.getShaderParameter(window.renderer.lighting.vertexshader, window.core.graphics3d.context.COMPILE_STATUS)) {
            console.debug(`lighting vertex shader log: ${window.core.graphics3d.context.getShaderInfoLog(window.renderer.lighting.vertexshader)}`);
        }
        if (!window.core.graphics3d.context.getShaderParameter(window.renderer.lighting.fragmentshader, window.core.graphics3d.context.COMPILE_STATUS)) {
            console.debug(`lighting fragment shader log: ${window.core.graphics3d.context.getShaderInfoLog(window.renderer.lighting.fragmentshader)}`);
        }
        if (!window.core.graphics3d.context.getProgramParameter(window.renderer.lighting.program, window.core.graphics3d.context.LINK_STATUS)) {
            console.debug(`lighting program log: ${window.core.graphics3d.context.getProgramInfoLog(window.renderer.lighting.program)}`);
        }
        /**--------------------- Lighting End ---------------------*/
    }
    _load() {
        window.core.dom.viewport.style.display = "none";
        window.core.dom.progress.style.display = "flex";
        window.core.dom.error.style.display = "none";
        Promise.all([
            window.core.font.black.load(),
            window.core.font.bold.load(),
            window.core.font.regular.load(),
            window.core.font.light.load(),
            window.core.font.thin.load()
        ]).then((results) => {
            document.fonts.add(results[0]);
            document.fonts.add(results[1]);
            document.fonts.add(results[2]);
            document.fonts.add(results[3]);
            document.fonts.add(results[4]);
            window.core.dom.viewport.style.display = "flex";
            window.core.dom.progress.style.display = "none";
            window.core.dom.error.style.display = "none";

            window.core.state.error = false;
            window.core.state.loaded = true;
            window.core.state.running = true;
            console.debug(results);
        }).catch((error) => {
            window.core.dom.viewport.style.display = "none";
            window.core.dom.progress.style.display = "none";
            window.core.dom.error.style.display = "flex";
            window.core.dom.title.innerHTML = "Load Error";
            window.core.dom.message.innerHTML = error;

            window.core.state.error = true;
            window.core.state.loaded = false;
            window.core.state.running = false;
            console.error(error);
        });
    }
    _render() {
        if (!window.core.state.error && window.core.state.running && window.core.state.loaded) {
            if (window.core.state.debug) {
                /**--------------------- Debugging Start ---------------------*/
                window.core.graphics3d.context.viewport(0, 0, window.core.state.width, window.core.state.height);
                window.core.graphics3d.context.enable(window.core.graphics3d.context.DEPTH_TEST);
                window.core.graphics3d.context.clear(window.core.graphics3d.context.DEPTH_BUFFER_BIT | window.core.graphics3d.context.COLOR_BUFFER_BIT);
                window.core.graphics3d.context.useProgram(window.renderer.debugging.program);
                window.core.graphics3d.context.uniformBlockBinding(window.renderer.debugging.program, 0, 0);
                window.core.graphics3d.context.bindBufferBase(window.core.graphics3d.context.UNIFORM_BUFFER, 0, window.content.camera.uniformbuffer);
                window.core.graphics3d.context.uniformBlockBinding(window.renderer.debugging.program, 1, 1);
                window.core.graphics3d.context.bindBufferBase(window.core.graphics3d.context.UNIFORM_BUFFER, 1, window.content.user.uniformbuffer);

                window.core.graphics3d.context.bindVertexArray(window.renderer.debugging.vertexarray);
                window.core.graphics3d.context.drawArrays(window.core.graphics3d.context.LINES, 0, window.renderer.debugging.vertexcount);
                window.core.graphics3d.context.bindVertexArray(null);

                window.core.graphics3d.context.bindBufferBase(window.core.graphics3d.context.UNIFORM_BUFFER, 1, window.content.light.uniformbuffer);
                window.core.graphics3d.context.bindBufferBase(window.core.graphics3d.context.UNIFORM_BUFFER, 0, window.content.camera.uniformbuffer);
                window.core.graphics3d.context.useProgram(null);
                window.core.graphics3d.context.disable(window.core.graphics3d.context.DEPTH_TEST);
                /**--------------------- Debugging End ---------------------*/

                /**--------------------- Displaying Start ---------------------*/
                window.core.graphics2d.context.clearRect(0, 0, window.core.state.width, window.core.state.height);

                if (window.core.state.user.transportationmode === "character") {
                    window.core.graphics2d.context.font = "normal 16px font_bold";
                    window.core.graphics2d.context.fillStyle = "#ffffff";
                    window.core.graphics2d.context.save();
                    window.core.graphics2d.context.transform(1, 0, 0, 1, 8, 24);
                    window.core.graphics2d.context.fillText(`HylonIG Simulator Character Debugger: ${window.core.timer.frame}`, 0, 0, window.core.state.width);
                    window.core.graphics2d.context.font = "normal 12px font_bold";
                    window.core.graphics2d.context.fillText(`User Name: ${window.core.state.user.name}`, 0, 24, window.core.state.width);
                    window.core.graphics2d.context.fillText(`User Score: ${window.core.state.user.score}`, 0, 36, window.core.state.width);
                    window.core.graphics2d.context.fillText(`User Health: ${window.core.state.user.health}`, 0, 48, window.core.state.width);
                    window.core.graphics2d.context.fillText(`User Magic: ${window.core.state.user.magic}`, 0, 60, window.core.state.width);
                    window.core.graphics2d.context.fillText(`User Speed: ${window.core.state.user.speed}`, 0, 72, window.core.state.width);
                    window.core.graphics2d.context.fillText(`User Attempts: ${window.core.state.user.attempts}`, 0, 84, window.core.state.width);
                    window.core.graphics2d.context.restore();
                }
                if (window.core.state.user.transportationmode === "vehicle") {
                    window.core.graphics2d.context.font = "bold 16px font_bold";
                    window.core.graphics2d.context.fillStyle = "#ffffff";
                    window.core.graphics2d.context.save();
                    window.core.graphics2d.context.transform(1, 0, 0, 1, 8, 24);
                    window.core.graphics2d.context.fillText(`HylonIG Simulator Vehicle Debugger: ${window.core.timer.frame}`, 0, 0, window.core.state.width);
                    window.core.graphics2d.context.font = "normal 12px font_bold";
                    window.core.graphics2d.context.fillText(`Vehicle Speed: ${window.content.vehicle.controller.currentVehicleSpeed()}`, 0, 24, window.core.state.width);
                    window.core.graphics2d.context.fillText(`Vehicle Steering: ${window.content.vehicle.controller.wheelSteering(0)}`, 0, 36, window.core.state.width);
                    window.core.graphics2d.context.fillText(`Vehicle Acceleration: ${window.content.vehicle.controller.wheelEngineForce(0)}`, 0, 48, window.core.state.width);
                    window.core.graphics2d.context.fillText(`Vehicle Brake: ${window.content.vehicle.controller.wheelBrake(0)}`, 0, 60, window.core.state.width);
                    window.core.graphics2d.context.restore();
                }
                /**--------------------- Displaying End ---------------------*/

            } else {
                /**--------------------- Shadowing Start ---------------------*/
                window.core.graphics3d.context.bindFramebuffer(window.core.graphics3d.context.FRAMEBUFFER, window.renderer.shadowing.framebuffer);
                window.core.graphics3d.context.viewport(0, 0, window.core.state.shadowwidth, window.core.state.shadowheight);
                window.core.graphics3d.context.enable(window.core.graphics3d.context.DEPTH_TEST);
                window.core.graphics3d.context.clear(window.core.graphics3d.context.DEPTH_BUFFER_BIT);
                window.core.graphics3d.context.useProgram(window.renderer.shadowing.program);
                window.core.graphics3d.context.uniformBlockBinding(window.renderer.shadowing.program, 0, 0);
                window.core.graphics3d.context.bindBufferBase(window.core.graphics3d.context.UNIFORM_BUFFER, 0, window.content.light.uniformbuffer);
                window.core.graphics3d.context.uniformBlockBinding(window.renderer.shadowing.program, 1, 1);
                window.core.graphics3d.context.bindBufferBase(window.core.graphics3d.context.UNIFORM_BUFFER, 1, window.content.user.uniformbuffer);

                window.core.graphics3d.context.bindBufferBase(window.core.graphics3d.context.UNIFORM_BUFFER, 1, window.content.user.uniformbuffer);
                window.core.graphics3d.context.bindBufferBase(window.core.graphics3d.context.UNIFORM_BUFFER, 0, window.content.light.uniformbuffer);
                window.core.graphics3d.context.useProgram(null);
                window.core.graphics3d.context.disable(window.core.graphics3d.context.DEPTH_TEST);
                window.core.graphics3d.context.bindFramebuffer(window.core.graphics3d.context.FRAMEBUFFER, null);
                /**--------------------- Shadowing End ---------------------*/

                /**--------------------- Lighting Start ---------------------*/
                window.core.graphics3d.context.viewport(0, 0, window.core.state.width, window.core.state.height);
                window.core.graphics3d.context.enable(window.core.graphics3d.context.DEPTH_TEST);
                window.core.graphics3d.context.clear(window.core.graphics3d.context.DEPTH_BUFFER_BIT | window.core.graphics3d.context.COLOR_BUFFER_BIT);
                window.core.graphics3d.context.useProgram(window.renderer.lighting.program);
                window.core.graphics3d.context.uniformBlockBinding(window.renderer.lighting.program, 0, 0);
                window.core.graphics3d.context.bindBufferBase(window.core.graphics3d.context.UNIFORM_BUFFER, 0, window.content.camera.uniformbuffer);
                window.core.graphics3d.context.uniformBlockBinding(window.renderer.lighting.program, 1, 1);
                window.core.graphics3d.context.bindBufferBase(window.core.graphics3d.context.UNIFORM_BUFFER, 1, window.content.light.uniformbuffer);
                window.core.graphics3d.context.uniformBlockBinding(window.renderer.lighting.program, 2, 2);
                window.core.graphics3d.context.bindBufferBase(window.core.graphics3d.context.UNIFORM_BUFFER, 2, window.content.user.uniformbuffer);

                window.core.graphics3d.context.bindBufferBase(window.core.graphics3d.context.UNIFORM_BUFFER, 2, window.content.user.uniformbuffer);
                window.core.graphics3d.context.bindBufferBase(window.core.graphics3d.context.UNIFORM_BUFFER, 1, window.content.light.uniformbuffer);
                window.core.graphics3d.context.bindBufferBase(window.core.graphics3d.context.UNIFORM_BUFFER, 0, window.content.camera.uniformbuffer);
                window.core.graphics3d.context.useProgram(null);
                window.core.graphics3d.context.disable(window.core.graphics3d.context.DEPTH_TEST);
                /**--------------------- Lighting End ---------------------*/

                /**--------------------- Displaying Start ---------------------*/
                window.core.graphics2d.context.clearRect(0, 0, window.core.state.width, window.core.state.height);

                window.core.graphics2d.context.font = "normal 16px font_bold";
                window.core.graphics2d.context.fillStyle = "#ffffff";
                window.core.graphics2d.context.save();
                window.core.graphics2d.context.transform(1, 0, 0, 1, 8, 24);
                window.core.graphics2d.context.fillText(`HylonIG Simulator: ${window.core.timer.frame}`, 0, 0, window.core.state.width);
                window.core.graphics2d.context.restore();
                /**--------------------- Displaying End ---------------------*/
            }

            if (window.core.state.user.attempts === 0) {
                /**--------------------- Displaying Start ---------------------*/
                window.core.graphics2d.context.clearRect(0, 0, window.core.state.width, window.core.state.height);

                window.core.graphics2d.context.fillStyle = "#000000";
                window.core.graphics2d.context.save();
                window.core.graphics2d.context.transform(1, 0, 0, 1, 0, 0);
                window.core.graphics2d.context.fillRect(0, 0, window.core.state.width, window.core.state.height);
                window.core.graphics2d.context.restore();

                window.core.graphics2d.context.font = "bold 64px font_bold";
                window.core.graphics2d.context.fillStyle = "#ffffff";
                window.core.graphics2d.context.save();
                window.core.graphics2d.context.transform(1, 0, 0, 1, 0, 0);
                window.core.graphics2d.context.fillText(`Game Over`, 84, 220, window.core.state.width);
                window.core.graphics2d.context.restore();
                /**--------------------- Displaying End ---------------------*/
                window.core.state.running = false;
            }

            /**--------------------- Rendering Start ---------------------*/
            window.core.graphics.context.clearRect(0, 0, window.core.state.width, window.core.state.height);
            window.core.graphics.context.drawImage(window.core.graphics3d.context.canvas.transferToImageBitmap(), 0, 0, window.core.state.width, window.core.state.height, 0, 0, window.core.state.width, window.core.state.height);
            window.core.graphics.context.drawImage(window.core.graphics2d.context.canvas.transferToImageBitmap(), 0, 0, window.core.state.width, window.core.state.height, 0, 0, window.core.state.width, window.core.state.height);
            /**--------------------- Rendering End ---------------------*/
        }
    }
    _refresh() {
        if (!window.core.state.error && window.core.state.running && window.core.state.loaded) {
            window.core.timer.begin = performance.now();
            window.core.timer.delta = (window.core.timer.begin - window.core.timer.end) / window.core.timer.increment;
            window.core.timer.end = window.core.timer.begin;

            if (window.core.state.user.transportationmode === "character") {
                if (window.navigator.getGamepads()[0] != null) {
                    window.core.state.user.translationx = 0.0;
                    window.core.state.user.translationz = 0.0;
                    window.core.state.user.direction = Math.round(Math.atan2(window.navigator.getGamepads()[0].axes[0], window.navigator.getGamepads()[0].axes[1]) * (180.0 / Math.PI));
                    if (window.navigator.getGamepads()[0].axes[1] < -0.5) {
                        window.core.state.user.translationz = -window.core.state.user.speed;
                    }
                    if (window.navigator.getGamepads()[0].axes[1] > 0.5) {
                        window.core.state.user.translationz = window.core.state.user.speed;
                    }
                    if (window.navigator.getGamepads()[0].axes[0] < -0.5) {
                        window.core.state.user.translationx = -window.core.state.user.speed;
                    }
                    if (window.navigator.getGamepads()[0].axes[0] > 0.5) {
                        window.core.state.user.translationx = window.core.state.user.speed;
                    }
                    if (window.navigator.getGamepads()[0].buttons[0].pressed) {
                        window.core.state.user.jump = true;
                    }
                    if (!window.navigator.getGamepads()[0].buttons[0].pressed) {
                        window.core.state.user.jump = false;
                    }
                    if (window.navigator.getGamepads()[0].buttons[1].pressed) {

                    }
                    if (window.navigator.getGamepads()[0].buttons[8].pressed) {

                    }
                }

                const grounded = window.content.character.controller.computedGrounded();
                if (grounded && window.core.state.user.velocity < 0) {
                    window.core.state.user.velocity = 0;
                }
                if (window.core.state.user.jump && grounded) {
                    window.core.state.user.velocity = window.core.state.user.jumpspeed;
                }
                window.core.state.user.velocity += window.core.state.user.gravity * window.core.physics.context.timestep;

                const desiredTranslation = { x: window.core.state.user.translationx * window.core.state.user.speed * window.core.physics.context.timestep, y: window.core.state.user.velocity * window.core.physics.context.timestep, z: window.core.state.user.translationz * window.core.state.user.speed * window.core.physics.context.timestep };

                window.content.character.controller.computeColliderMovement(window.content.character.collider, desiredTranslation);
                let nextposition = window.content.character.controller.computedMovement();
                let currentposition = window.content.character.rigidbody.translation();
                window.content.character.rigidbody.setNextKinematicTranslation({ x: currentposition.x + nextposition.x, y: currentposition.y + nextposition.y, z: currentposition.z + nextposition.z });

                if ((window.content.character.rigidbody.translation().y < -25.0) || (window.core.state.user.health <= 0)) {
                    window.core.state.user.attempts--;
                    window.content.character.rigidbody.setNextKinematicTranslation({ x: 0.0, y: 3.0, z: 0.0 });
                }
            }
            if (window.core.state.user.transportationmode === "vehicle") {
                if (window.navigator.getGamepads()[0] != null) {


                    if (!window.navigator.getGamepads()[0].buttons[0].pressed) {
                        window.content.vehicle.controller.setWheelEngineForce(window.content.vehicle.BACK_SIDE_DRIVER_WHEEL, window.content.vehicle.wheelEngineForce);
                        window.content.vehicle.controller.setWheelEngineForce(window.content.vehicle.BACK_SIDE_PASSENGER_WHEEL, window.content.vehicle.wheelEngineForce);
                    }
                    if (window.navigator.getGamepads()[0].buttons[1].pressed) {
                        window.content.vehicle.controller.setWheelBrake(window.content.vehicle.BACK_SIDE_DRIVER_WHEEL, window.content.vehicle.wheelBrake);
                        window.content.vehicle.controller.setWheelBrake(window.content.vehicle.BACK_SIDE_PASSENGER_WHEEL, window.content.vehicle.wheelBrake);

                    }
                    if (window.navigator.getGamepads()[0].buttons[8].pressed) {

                    }
                    window.content.vehicle.wheelSteering = glMatrix.glMatrix.toRadian(window.navigator.getGamepads()[0].axes[0] * -45.0);
                    window.content.vehicle.controller.setWheelSteering(window.content.vehicle.FRONT_SIDE_DRIVER_WHEEL, window.content.vehicle.wheelSteering);
                    window.content.vehicle.controller.setWheelSteering(window.content.vehicle.FRONT_SIDE_PASSENGER_WHEEL, window.content.vehicle.wheelSteering);

                    window.content.vehicle.controller.updateVehicle(window.core.physics.context.timestep);
                    if ((window.content.vehicle.rigidbody.translation().y < -25.0) || (window.core.state.user.health <= 0)) {
                        window.core.state.user.attempts--;
                        window.content.vehicle.rigidbody.setNextKinematicTranslation({ x: 0.0, y: 3.0, z: 0.0 });
                    }
                }
            }

            window.core.physics.context.step(window.core.physics.queue);
            window.core.physics.queue.drainCollisionEvents((handle1, handle2, started) => {
                if (started) {
                    console.debug(`${window.content.collisionmap.get(handle1)}:${window.content.collisionmap.get(handle2)}`);
                    if ((window.content.collisionmap.get(handle1) === "ball") && (window.content.collisionmap.get(handle2) === "character")) {
                        window.core.state.user.health -= 10.0;
                    }
                }
            });
            window.core.physics.queue.drainContactForceEvents(event => { });


            window.renderer.debugging.attributes = window.core.physics.context.debugRender();

            window.core.graphics3d.context.bindBuffer(window.core.graphics3d.context.ARRAY_BUFFER, window.renderer.debugging.vertexbuffer);
            window.core.graphics3d.context.bufferSubData(window.core.graphics3d.context.ARRAY_BUFFER, 0, window.renderer.debugging.attributes.vertices);
            window.core.graphics3d.context.bindBuffer(window.core.graphics3d.context.ARRAY_BUFFER, null);

            window.core.graphics3d.context.bindBuffer(window.core.graphics3d.context.ARRAY_BUFFER, window.renderer.debugging.colorbuffer);
            window.core.graphics3d.context.bufferSubData(window.core.graphics3d.context.ARRAY_BUFFER, 0, window.renderer.debugging.attributes.colors);
            window.core.graphics3d.context.bindBuffer(window.core.graphics3d.context.ARRAY_BUFFER, null);

            if (window.core.state.user.transportationmode === "character") {
                window.content.user.uniformbuffersource = new Float32Array([
                    ...glMatrix.mat4.fromRotationTranslationScale(glMatrix.mat4.create(), glMatrix.quat.fromEuler(glMatrix.quat.create(), 0, 0, 0), glMatrix.vec3.fromValues(-window.content.character.rigidbody.translation().x, -window.content.character.rigidbody.translation().y, -window.content.character.rigidbody.translation().z), glMatrix.vec3.fromValues(1.0, 1.0, 1.0)),
                    ...glMatrix.mat4.fromRotationTranslationScale(glMatrix.mat4.create(), glMatrix.quat.fromEuler(glMatrix.quat.create(), 0, window.core.state.user.direction, 0), glMatrix.vec3.fromValues(0.0, 0.0, 0.0), glMatrix.vec3.fromValues(1.0, 1.0, 1.0))
                ]);
                window.core.graphics3d.context.bindBuffer(window.core.graphics3d.context.UNIFORM_BUFFER, window.content.user.uniformbuffer);
                window.core.graphics3d.context.bufferSubData(window.core.graphics3d.context.UNIFORM_BUFFER, 0, window.content.user.uniformbuffersource);
                window.core.graphics3d.context.bindBuffer(window.core.graphics3d.context.UNIFORM_BUFFER, null);

                window.core.audio.context.listener.positionX.setValueAtTime(window.content.character.rigidbody.translation().x, window.core.audio.context.currentTime);
                window.core.audio.context.listener.positionY.setValueAtTime(window.content.character.rigidbody.translation().y, window.core.audio.context.currentTime);
                window.core.audio.context.listener.positionZ.setValueAtTime(window.content.character.rigidbody.translation().z, window.core.audio.context.currentTime);
            }
            if (window.core.state.user.transportationmode === "vehicle") {
                window.content.user.uniformbuffersource = new Float32Array([
                    ...glMatrix.mat4.fromRotationTranslationScale(glMatrix.mat4.create(), glMatrix.quat.fromEuler(glMatrix.quat.create(), 0, 0, 0), glMatrix.vec3.fromValues(-window.content.vehicle.rigidbody.translation().x, -window.content.vehicle.rigidbody.translation().y, -window.content.vehicle.rigidbody.translation().z), glMatrix.vec3.fromValues(1.0, 1.0, 1.0)),
                    ...glMatrix.mat4.fromRotationTranslationScale(glMatrix.mat4.create(), glMatrix.quat.fromEuler(glMatrix.quat.create(), 0, window.core.state.user.direction, 0), glMatrix.vec3.fromValues(0.0, 0.0, 0.0), glMatrix.vec3.fromValues(1.0, 1.0, 1.0))
                ]);
                window.core.graphics3d.context.bindBuffer(window.core.graphics3d.context.UNIFORM_BUFFER, window.content.user.uniformbuffer);
                window.core.graphics3d.context.bufferSubData(window.core.graphics3d.context.UNIFORM_BUFFER, 0, window.content.user.uniformbuffersource);
                window.core.graphics3d.context.bindBuffer(window.core.graphics3d.context.UNIFORM_BUFFER, null);

                window.core.audio.context.listener.positionX.setValueAtTime(window.content.character.rigidbody.translation().x, window.core.audio.context.currentTime);
                window.core.audio.context.listener.positionY.setValueAtTime(window.content.character.rigidbody.translation().y, window.core.audio.context.currentTime);
                window.core.audio.context.listener.positionZ.setValueAtTime(window.content.character.rigidbody.translation().z, window.core.audio.context.currentTime);                
            }
        }
    }
    _process(callback) {
        window.core.timer.frame = requestAnimationFrame(callback);
    }
    _unprocess() {
        cancelAnimationFrame(window.core.timer.frame);
    }
    _deinitialize() {
        window.core.graphics3d.context.detachShader(window.renderer.lighting.program, window.renderer.lighting.fragmentshader);
        window.core.graphics3d.context.detachShader(window.renderer.lighting.program, window.renderer.lighting.vertexshader);
        window.core.graphics3d.context.deleteProgram(window.renderer.lighting.program);
        window.core.graphics3d.context.deleteShader(window.renderer.lighting.fragmentshader);
        window.core.graphics3d.context.deleteShader(window.renderer.lighting.vertexshader);

        window.core.graphics3d.context.deleteFramebuffer(window.renderer.shadowing.framebuffer);
        window.core.graphics3d.context.deleteTexture(window.renderer.shadowing.texture);
        window.core.graphics3d.context.detachShader(window.renderer.shadowing.program, window.renderer.shadowing.fragmentshader);
        window.core.graphics3d.context.detachShader(window.renderer.shadowing.program, window.renderer.shadowing.vertexshader);
        window.core.graphics3d.context.deleteProgram(window.renderer.shadowing.program);
        window.core.graphics3d.context.deleteShader(window.renderer.shadowing.fragmentshader);
        window.core.graphics3d.context.deleteShader(window.renderer.shadowing.vertexshader);

        window.core.graphics3d.context.deleteVertexArray(window.renderer.debugging.vertexarray);
        window.core.graphics3d.context.deleteBuffer(window.renderer.debugging.colorbuffer);
        window.core.graphics3d.context.deleteBuffer(window.renderer.debugging.vertexbuffer);
        window.core.graphics3d.context.detachShader(window.renderer.debugging.program, window.renderer.debugging.fragmentshader);
        window.core.graphics3d.context.detachShader(window.renderer.debugging.program, window.renderer.debugging.vertexshader);
        window.core.graphics3d.context.deleteProgram(window.renderer.debugging.program);
        window.core.graphics3d.context.deleteShader(window.renderer.debugging.fragmentshader);
        window.core.graphics3d.context.deleteShader(window.renderer.debugging.vertexshader);

        window.core.audio.context.suspend();
        window.core.audio.context.close();

        if (window.core.state.user.transportationmode === "character") {
            window.core.physics.context.removeCharacterController(window.content.character.controller);
            window.core.physics.context.removeCollider(window.content.character.collider);
            window.core.physics.context.removeRigidBody(window.content.character.rigidbody);
        }
        if (window.core.state.user.transportationmode === "vehicle") {
            window.core.physics.context.removeVehicleController(window.content.vehicle.controller);
            window.core.physics.context.removeCollider(window.content.vehicle.collider);
            window.core.physics.context.removeRigidBody(window.content.vehicle.rigidbody);
        }

        window.core.physics.context.removeCollider(window.content.ball.collider);
        window.core.physics.context.removeRigidBody(window.content.ball.rigidbody);

        window.core.physics.context.removeCollider(window.content.stage.collider);
        window.core.physics.context.removeRigidBody(window.content.stage.rigidbody);

        window.core.physics.context.free();

        delete window.core;
        delete window.content;
        delete window.renderer;
    }
    _reinitialize() {
        window.location.reload();
    }
    _preloop() {
        this._initialize();
        this._load();
    }
    _loop() {
        this._render();
        this._refresh();
        this._process(this._loop.bind(this));
    }
    _unloop() {
        this._unprocess();
    }
    _postloop() {
        this._deinitialize();
    }
    _reloop() {
        this._reinitialize();
    }
    _start() {
        this._preloop();
    }
    _play() {
        this._loop();
    }
    _pause() {
        this._unloop();
    }
    _stop() {
        this._postloop();
    }
    _reset() {
        this._reloop();
    }
    launch() {
        RAPIER.init().then(() => {
            window.addEventListener("keypress", (event) => {
                switch (event.key) {
                    case '1': this._start(); this._play(); break;
                    case '2': this._pause(); this._stop(); this._reset(); break;
                    default: break;
                }
            })
        }).catch((error) => {
            console.error(error);
        });
    }
}

let simulator = new BaseSimulator();
simulator.launch();
