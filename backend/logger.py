import datetime

def log_event(event):

    with open("security_log.txt","a") as file:
        file.write(str(datetime.datetime.now()) + " : " + event + "\n")