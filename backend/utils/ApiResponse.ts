class ApiResponce {

    statuscode: number;
    message: String;
    data: object;
    success: boolean;
    constructor(statuscode: number, message: string = "Success", data: object, success: boolean) {
        this.statuscode = statuscode;
        this.message = message;
        this.data = data;
        this.success = statuscode < 400
    }
}
export { ApiResponce }